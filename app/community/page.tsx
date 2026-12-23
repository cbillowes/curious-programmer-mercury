import {
  FaBullseye,
  FaCheck,
  FaCircleInfo,
  FaComments,
  FaGithub,
  FaHeart,
  FaXmark,
} from "react-icons/fa6";

import { getPageMetadata } from "@/lib/utils";
import { Page } from "@/components/page";
import {
  PolicyBody,
  PolicyDetails,
  PolicyIntro,
  PolicyLink,
  PolicyList,
  PolicySection,
  type PolicyItem,
} from "@/components/policy";

const facts: PolicyItem[] = [
  {
    icon: FaGithub,
    title: "The platform",
    content: (
      <>
        Comments run on the third-party{" "}
        <PolicyLink href="https://utteranc.es">Utterances</PolicyLink> platform. Utterances does not
        collect any personal information, does not log, write or retain any data, sets a cookie to
        store the github api token. Utterances may employ third-party companies and individuals due
        to the following reasons: Utterances uses GitHub issues to store issues and comments.
      </>
    ),
  },
  {
    icon: FaComments,
    title: "Moderation",
    content:
      "Your thoughts are important to me. I read, moderate and allow all comments that are not offensive.",
  },
];

export async function generateMetadata() {
  return getPageMetadata({
    title: "Community Guidelines",
    description:
      "Essentially, words can hurt. Be nice but clear! That is the essence of the way you need to communicate.",
    slug: "/community",
    image: "/hero/community-guidelines.webp",
    type: "website",
  });
}

export default function CommunityPage() {
  return (
    <Page>
      <PolicyIntro
        title="Community Guidelines"
        tagline="Essentially, words can hurt. Be nice but clear! That is the essence of the way you need to communicate."
        updated="2025-11-21"
      />
      <PolicyBody>
        <PolicySection id="know" icon={FaCircleInfo} title="Things to know">
          <PolicyDetails items={facts} />
        </PolicySection>
        <PolicySection id="tone" icon={FaHeart} title="Tone and Attitude">
          <PolicyList
            items={[
              { icon: FaCheck, content: "Be inviting, passionate and share your thoughts." },
              {
                icon: FaXmark,
                tone: "bad",
                content: "Please do not personally attack or use hurtful words.",
              },
              {
                icon: FaXmark,
                tone: "bad",
                content:
                  "Do not criticize a brand, company or product, and attacking people on the basis of their race, religion, sex, gender, sexual orientation, disability or age.",
              },
              {
                icon: FaXmark,
                tone: "bad",
                content: "No racism, sexism, homophobia or other forms of hate-speech!",
              },
            ]}
          />
        </PolicySection>
        <PolicySection id="clarity" icon={FaBullseye} title="Clarity and Intent">
          <PolicyList
            items={[
              {
                icon: FaCheck,
                content: "Be clear and intentional to avoid ambiguity in your messages.",
              },
              {
                icon: FaXmark,
                tone: "bad",
                content: "Do not “shout”, be sarcastic, condescending or mean.",
              },
            ]}
          />
        </PolicySection>
      </PolicyBody>
    </Page>
  );
}
