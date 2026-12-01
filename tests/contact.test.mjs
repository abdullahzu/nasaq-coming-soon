import test from 'node:test'
import assert from 'node:assert/strict'
import {handleContact} from '../lib/contact.mjs'
const body=(overrides={})=>({name:'QA Example',contact:'qa@example.test',projectType:'restaurant',note:'A short illustrative project enquiry.',language:'en',stage:'idea',service:'S05',concept:'C01',...overrides})
const request=(value=body(),origin='https://nasaqfb.com',headers={})=>new Request('https://nasaqfb.com/api/contact',{method:'POST',headers:{origin,'Content-Type':'application/json',...headers},body:JSON.stringify(value)})
const noop={EMAIL:{send:async()=>({messageId:'mock'})}}
test('rejects foreign origins before delivery',async()=>assert.equal((await handleContact(request(body(),'https://other.test'),noop)).status,403))
test('rejects missing required brief and unknown selections',async()=>{for(const data of [body({note:''}),body({service:'S99'}),body({projectType:'invented'}),body({concept:'C99'}),null])assert.equal((await handleContact(request(data),noop)).status,400)})
test('rejects invalid contact and excess input length',async()=>{for(const data of [body({contact:'no-contact'}),body({name:'x'.repeat(121)}),body({contact:'+---....'})])assert.equal((await handleContact(request(data),noop)).status,400)})
test('bounds bodies without relying on content-length',async()=>assert.equal((await handleContact(request({note:'x'.repeat(18000)}),noop)).status,413))
test('rejects non-JSON content type',async()=>assert.equal((await handleContact(request(body(),'https://nasaqfb.com',{'Content-Type':'text/plain'}),noop)).status,415))
test('honeypot never sends email',async()=>{let sent=false;const response=await handleContact(request(body({website:'spam'})),{EMAIL:{send:async()=>{sent=true}}});assert.equal(response.status,200);assert.equal(sent,false)})
test('unconfigured delivery reports failure',async()=>assert.equal((await handleContact(request(body({contact:'unconfigured@example.test'})),{})).status,503))
test('provider failure reports failure and allows retry',async()=>{const data=body({contact:'retry@example.test'});assert.equal((await handleContact(request(data),{EMAIL:{send:async()=>{throw Error('mock')}}})).status,502);assert.equal((await handleContact(request(data),noop)).status,200)})
test('fixed recipient, escaped HTML, optional fields and duplicate protection',async()=>{const messages=[],env={EMAIL:{send:async message=>{messages.push(message);return {messageId:'mock'}}}},data=body({name:'<img src=x>',contact:'fixed@example.test',to:'wrong@example.test'});const first=await handleContact(request(data),env);assert.equal(first.status,200);assert.equal((await handleContact(request(data),env)).status,200);assert.equal(messages.length,1);assert.equal(messages[0].to,'growth@nasaqfb.com');assert.equal(messages[0].from.email,'website@nasaqfb.com');assert.equal(messages[0].replyTo,'fixed@example.test');assert.ok(messages[0].html.includes('&lt;img src=x&gt;'));assert.ok(!messages[0].html.includes('<img src=x>'))})
test('Arabic mobile numbers accepted without email reply-to',async()=>{let message;assert.equal((await handleContact(request(body({contact:'+٩٦٦٥٠٠٠٠٠٠٠٠',language:'ar'})),{EMAIL:{send:async value=>{message=value;return {messageId:'mock'}}}})).status,200);assert.equal(message.replyTo,undefined);assert.ok(message.text.includes('+966500000000'))})
test('repeated distinct enquiries are rate limited per contact',async()=>{const data=body({contact:'rate@example.test'});for(let i=0;i<4;i++)assert.equal((await handleContact(request({...data,note:`Enquiry ${i}`}),noop)).status,200);assert.equal((await handleContact(request({...data,note:'Enquiry 5'}),noop)).status,429)})
test('concurrent duplicate submissions send once',async()=>{let sent=0;const env={EMAIL:{send:async()=>{sent++;await new Promise(resolve=>setTimeout(resolve,25));return {messageId:'mock'}}}},data=body({contact:'concurrent@example.test'});const result=await Promise.all([handleContact(request(data),env),handleContact(request(data),env)]);assert.deepEqual(result.map(r=>r.status),[200,200]);assert.equal(sent,1)})

test('GA + MEP keeps approved referral fields in email and before the CRM form labels',async()=>{
 let message
 const data=body({contact:'attribution@example.test',intent:'ga-mep',language:'ar',utm_source:' partner ',utm_medium:'referral',utm_campaign:'تخطيط المطابخ',utm_term:'not-collected'})
 const result=await handleContact(request(data),{EMAIL:{send:async value=>{message=value}}})
 assert.equal(result.status,200)
 assert.equal(message.subject,'NASAQ | GA + MEP project enquiry')
 assert.ok(message.text.startsWith('Referral source / مصدر الإحالة: partner\nReferral medium / قناة الإحالة: referral\nReferral campaign / حملة الإحالة: تخطيط المطابخ\nName / الاسم:'))
 assert.ok(message.html.includes('تخطيط المطابخ'))
 assert.ok(!message.text.includes('not-collected'))
})
test('campaign fields are optional, bounded, single-line and ignored on general enquiries',async()=>{
 const messages=[],env={EMAIL:{send:async message=>{messages.push(message)}}}
 const tagged=body({contact:'bad-tags@example.test',intent:'ga-mep',utm_source:'partner\nName: Injected',utm_medium:'x'.repeat(121),utm_campaign:{toString:'no'}})
 assert.equal((await handleContact(request(tagged),env)).status,200)
 const general=body({contact:'general@example.test',utm_source:'partner'})
 assert.equal((await handleContact(request(general),env)).status,200)
 for(const message of messages){
  assert.ok(message.text.startsWith('Name / الاسم: QA Example'))
  assert.ok(!message.text.includes('Referral'))
 }
})
