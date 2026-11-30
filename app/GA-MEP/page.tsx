import CampaignPage from '@/components/ga-mep/campaign-page'
import {campaignMetadata} from '@/components/ga-mep/metadata'
export const metadata = campaignMetadata('en')
export default function Page() { return <CampaignPage lang="en" /> }
