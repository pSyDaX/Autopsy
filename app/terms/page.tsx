import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="p-8 max-w-2xl w-full mx-auto space-y-8 font-sans">
      <div className="border-b border-[#181c28] pb-6">
        <h1 className="text-xl font-bold text-slate-100 font-mono">
          Terms of Service
        </h1>
        <p className="text-xs text-slate-400">
          Last updated: December 14, 2026
        </p>
      </div>

      <div className="prose prose-slate max-w-none">
        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Agreement to Our Legal Terms
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We are API Autopsy ("we," "our," "us"), a company registered in
          India at 145B Pardewanpur Lal Bangla, Kanpur, Uttar Pradesh 208007,
          India.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          We operate the website
          <a
            href="https://autopsy-gules.vercel.app/"
            className="text-rose-400 hover:text-rose-300 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://autopsy-gules.vercel.app/
          </a>{" "}
          (the "Site"), as well as any other related products and services that
          refer or link to these legal terms (the "Legal Terms") (collectively,
          the "Services").
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          You can contact us by phone at <b>+917905272310</b>, email at{" "}
          <a
            href="mailto:adarshpawaiya345@gmail.com"
            className="text-rose-400 hover:text-rose-300 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            adarshpawaiya345@gmail.com
          </a>{" "}
          , or by mail to 145B Pardewanpur Lal Bangla, Kanpur, Uttar Pradesh
          208007, India.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          These Legal Terms constitute a legally binding agreement made between
          you, whether personally or on behalf of an entity ("you"), and API
          Autopsy, concerning your access to and use of the Services. You agree
          that by accessing the Services, you have read, understood, and agreed
          to be bound by all of these Legal Terms. <b>IF YOU DO NOT AGREE WITH
          ALL OF THESE LEGAL TERMS, THEN YOU ARE EXPRESSLY PROHIBITED FROM
          USING THE SERVICES AND YOU MUST DISCONTINUE USE IMMEDIATELY.</b>
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          We recommend that you print a copy of these Legal Terms for your
          records.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Table of Contents
        </h2>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>1. Our Services</li>
          <li>2. Intellectual Property Rights</li>
          <li>3. User Representations</li>
          <li>4. User Registration</li>
          <li>5. Purchases and Payment</li>
          <li>6. Subscriptions</li>
          <li>7. Prohibited Activities</li>
          <li>8. User Generated Contributions</li>
          <li>9. Contribution License</li>
          <li>10. Third-Party Websites and Content</li>
          <li>11. Services Management</li>
          <li>12. Privacy Policy</li>
          <li>13. Term and Termination</li>
          <li>14. Modifications and Interruptions</li>
          <li>15. Governing Law</li>
          <li>16. Dispute Resolution</li>
          <li>17. Corrections</li>
          <li>18. Disclaimer</li>
          <li>19. Limitations of Liability</li>
          <li>20. Indemnification</li>
          <li>21. User Data</li>
          <li>22. Electronic Communications, Transactions, and Signatures</li>
          <li>23. California Users and Residents</li>
          <li>24. Miscellaneous</li>
          <li>25. Contact Us</li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          1. Our Services
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          The information provided when using the Services is not intended for
          distribution to or use by any person or entity in any jurisdiction or
          country where such distribution or use would be contrary to law or
          regulation or which would subject us to any registration requirement
          within such jurisdiction or country. Accordingly, those persons who
          choose to access the Services from other locations do so on their own
          initiative and are solely responsible for compliance with local laws,
          if and to the extent local laws are applicable.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          The Services are not tailored to comply with industry-specific
          regulations (Health Insurance Portability and Accountability Act
          (HIPAA), Federal Information Security Management Act (FISMA), etc.),
          so if your interactions would be subjected to such laws, you may not
          use the Services. You may not use the Services in a way that would
          violate the Gramm-Leach-Bliley Act (GLBA).
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          2. Intellectual Property Rights
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We are the owner or the licensee of all intellectual property rights
          in our Services, including all source code, databases, functionality,
          software, website designs, audio, video, text, photographs, and
          graphics in the Services (collectively, the "Content"), as well as
          the trademarks, service marks, and logos contained therein (the
          "Marks").
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          Our Content and Marks are protected by copyright and trademark laws
          (and various other intellectual property rights and unfair
          competition laws) and treaties in the United States and around the
          world.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          The Content and Marks are provided in or through the Services
          "AS IS" for your personal, non-commercial use or internal business
          purpose only.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          Except as set out in this section or elsewhere in our Legal Terms, no
          part of the Services and no Content or Marks may be copied,
          reproduced, aggregated, republished, uploaded, posted, publicly
          displayed, encoded, translated, transmitted, distributed, sold,
          licensed, or otherwise exploited for any commercial purpose
          whatsoever, without our express prior written permission.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          3. User Representations
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          By using the Services, you represent and warrant that:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>All registration information you submit will be true, accurate, current, and complete.</li>
          <li>You will maintain the accuracy of such information and promptly update such registration information as necessary.</li>
          <li>You have the legal capacity and you agree to comply with these Legal Terms.</li>
          <li>You are not a minor in the jurisdiction in which you reside.</li>
          <li>You will not access the Services through automated or non-human means, whether through a bot, script or otherwise.</li>
          <li>You will not use the Services for any illegal or unauthorized purpose.</li>
          <li>Your use of the Services will not violate any applicable law or regulation.</li>
        </ul>
        <p className="text-sm text-slate-400 leading-relaxed">
          If you provide any information that is untrue, inaccurate, not
          current, or incomplete, we have the right to suspend or terminate your
          account and refuse any and all current or future use of the Services
          (or any portion thereof).
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          4. User Registration
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          You may be required to register to use the Services. You agree to
          keep your password confidential and will be responsible for all use of
          your account and password. We reserve the right to remove, reclaim, or
          change a username you select if we determine, in our sole discretion,
          that such username is inappropriate, obscene, or otherwise
          objectionable.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          5. Purchases and Payment
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We accept the following forms of payment:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>Visa</li>
          <li>Mastercard</li>
        </ul>
        <p className="text-sm text-slate-400 leading-relaxed">
          You agree to provide current, complete, and accurate purchase and
          account information for all purchases made via the Services. You
          further agree to promptly update account and payment information,
          including email address, payment method, and payment card expiration
          date, so that we can complete your transactions and contact you as
          needed. Sales tax will be added to the price of purchases as deemed
          required by us. We may change prices at any time. All payments shall
          be in US dollars.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          You agree to pay all charges at the prices then in effect for your
          purchases and any applicable shipping fees, and you authorize us to
          charge your chosen payment provider for any such amounts upon placing
          your order. We reserve the right to correct any errors or mistakes in
          pricing, even if we have already requested or received payment.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          We reserve the right to refuse any order placed through the Services.
          We may, in our sole discretion, limit or cancel quantities purchased
          per person, per household, or per order.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          6. Subscriptions
        </h2>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Billing and Renewal
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          Your subscription will continue and automatically renew unless
          canceled. You consent to our charging your payment method on a
          recurring basis without requiring your prior approval for each
          recurring charge, until such time as you cancel the applicable order.
          The length of your billing cycle is monthly.
        </p>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Cancellation
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          All purchases are non-refundable. You can cancel your subscription at
          any time by contacting us using the contact information provided
          below. Your cancellation will take effect at the end of the current
          paid term. If you have any questions or are unsatisfied with our
          Services, please email us at{" "}
          <a
            href="mailto:adarshpawaiya345@gmail.com"
            className="text-rose-400 hover:text-rose-300 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            adarshpawaiya345@gmail.com
          </a>
          .
        </p>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Fee Changes
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          We may, from time to time, make changes to the subscription fee and
          will communicate any price changes to you in accordance with
          applicable law.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          7. Prohibited Activities
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          You may not access or use the Services for any purpose other than
          that for which we make the Services available. The Services may not
          be used in connection with any commercial endeavors except those that
          are specifically endorsed or approved by us.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          As a user of the Services, you agree not to:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>Systematically retrieve data or other content from the Services to create or compile, directly or indirectly, a collection, compilation, database, or directory without written permission from us.</li>
          <li>Trick, defraud, or mislead us and other users, especially in any attempt to learn sensitive account information such as user passwords.</li>
          <li>Circumvent, disable, or otherwise interfere with security-related features of the Services.</li>
          <li>Disparage, tarnish, or otherwise harm, in our opinion, us and/or the Services.</li>
          <li>Use any information obtained from the Services in order to harass, abuse, or harm another person.</li>
          <li>Make improper use of our support services or submit false reports of abuse or misconduct.</li>
          <li>Use the Services in a manner inconsistent with any applicable laws or regulations.</li>
          <li>Engage in unauthorized framing of or linking to the Services.</li>
          <li>Upload or transmit viruses, Trojan horses, or other material that interferes with any party's uninterrupted use and enjoyment of the Services.</li>
          <li>Engage in any automated use of the system, such as using scripts to send comments or messages, or using any data mining, robots, or similar data gathering and extraction tools.</li>
          <li>Attempt to bypass any measures of the Services designed to prevent or restrict access to the Services.</li>
          <li>Use a buying agent or purchasing agent to make purchases on the Services.</li>
          <li>Make any unauthorized use of the Services, including collecting usernames and/or email addresses of users by electronic or other means for the purpose of sending unsolicited email.</li>
          <li>Use the Services as part of any effort to compete with us or otherwise use the Services and/or the Content for any revenue-generating endeavor or commercial enterprise.</li>
          <li>Use the Services to advertise or offer to sell goods and services.</li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          8. User Generated Contributions
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          The Services does not offer users to submit or post content. We may
          provide you with the opportunity to create, submit, post, display,
          transmit, perform, publish, distribute, or broadcast content and
          materials to us or on the Services, including but not limited to
          text, writings, video, audio, photographs, graphics, comments,
          suggestions, or personal information or other material (collectively,
          "Contributions"). Contributions may be viewable by other users of the
          Services and through third-party websites.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          Any use of the Services in violation of the foregoing violates these
          Legal Terms and may result in, among other things, termination or
          suspension of your rights to use the Services.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          9. Contribution License
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          You and Services agree that we may access, store, process, and use
          any information and personal data that you provide following the
          terms of the Privacy Policy and your choices (including settings).
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          By submitting suggestions or other feedback regarding the Services,
          you agree that we can use and share such feedback for any purpose
          without compensation to you.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          We do not assert any ownership over your Contributions. You retain
          full ownership of all of your Contributions and any intellectual
          property rights or other proprietary rights associated with your
          Contributions. We are not liable for any statements or
          representations in your Contributions provided by you in any area on
          the Services. You are solely responsible for your Contributions to
          the Services and you expressly agree to exonerate us from any and all
          responsibility and to refrain from any legal action against us
          regarding your Contributions.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          10. Third-Party Websites and Content
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          The Services may contain (or you may be sent via the Site) links to
          other websites ("Third-Party Websites") as well as articles,
          photographs, text, graphics, pictures, designs, music, sound, video,
          information, applications, software, and other content or items
          belonging to or originating from third parties ("Third-Party
          Content"). Such Third-Party Websites and Third-Party Content are not
          investigated, monitored, or checked for accuracy, appropriateness, or
          completeness by us, and we are not responsible for any Third-Party
          Websites accessed through the Services or any Third-Party Content
          posted on, available through, or installed from the Services.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          Inclusion of, linking to, or permitting the use or installation of
          any Third-Party Websites or any Third-Party Content does not imply
          approval or endorsement thereof by us. If you decide to leave the
          Services and access the Third-Party Websites or to use or install any
          Third-Party Content, you do so at your own risk, and you should be
          aware these Legal Terms no longer govern.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          11. Services Management
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We reserve the right, but not the obligation, to:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>Monitor the Services for violations of these Legal Terms.</li>
          <li>Take appropriate legal action against anyone who, in our sole discretion, violates the law or these Legal Terms.</li>
          <li>In our sole discretion, refuse, restrict access to, limit the availability of, or disable any of your Contributions or any portion thereof.</li>
          <li>Remove from the Services or otherwise disable all files and content that are excessive in size or are in any way burdensome to our systems.</li>
          <li>Otherwise manage the Services in a manner designed to protect our rights and property and to facilitate the proper functioning of the Services.</li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          12. Privacy Policy
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We care about data privacy and security. Please review our Privacy
          Policy:{" "}
          <a
            href="https://autopsy-gules.vercel.app/privacy"
            className="text-rose-400 hover:text-rose-300 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://autopsy-gules.vercel.app/privacy
          </a>
          . By using the Services, you agree to be bound by our Privacy Policy,
          which is incorporated into these Legal Terms.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          Please be advised the Services are hosted in India. If you access the
          Services from any other region of the world with laws or other
          requirements governing personal data collection, use, or disclosure
          that differ from applicable laws in India, then through your
          continued use of the Services, you are transferring your data to
          India, and you expressly consent to have your data transferred to and
          processed in India.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          13. Term and Termination
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          These Legal Terms shall remain in full force and effect while you use
          the Services. Without limiting any other provision of these Legal
          Terms, we reserve the right to, in our sole discretion and without
          notice or liability, deny access to and use of the Services (including
          blocking certain IP addresses), to any person for any reason or for no
          reason, including without limitation for breach of any representation,
          warranty, or covenant contained in these Legal Terms or of any
          applicable law or regulation.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          If we terminate or suspend your account for any reason, you are
          prohibited from registering and creating a new account under your
          name, a fake or borrowed name, or the name of any third party, even
          if you may be acting on behalf of the third party.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          14. Modifications and Interruptions
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We reserve the right to change, modify, or remove the contents of the
          Services at any time or for any reason at our sole discretion without
          notice. However, we have no obligation to update any information on
          our Services. We will not be liable to you or any third party for any
          modification, price change, suspension, or discontinuance of the
          Services.
        </p>
        <p className="text-sm text-slate-400 leading-relaxed">
          We cannot guarantee the Services will be available at all times. We
          may experience hardware, software, or other problems or need to
          perform maintenance related to the Services, resulting in
          interruptions, delays, or errors. We reserve the right to change,
          revise, update, suspend, discontinue, or otherwise modify the
          Services at any time or for any reason without notice to you.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          15. Governing Law
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          These Legal Terms shall be governed by and defined following the laws
          of India. API Autopsy and yourself irrevocably consent that the
          courts of India shall have exclusive jurisdiction to resolve any
          dispute which may arise in connection with these Legal Terms.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          16. Dispute Resolution
        </h2>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Informal Negotiations
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          To expedite resolution and control the cost of any dispute,
          controversy, or claim related to these Legal Terms (each a "Dispute"
          and collectively, the "Disputes") brought by either you or us
          (individually, a "Party" and collectively, the "Parties"), the
          Parties agree to first attempt to negotiate any Dispute (except those
          Disputes expressly provided below) informally for at least thirty
          (30) days before initiating arbitration. Such informal negotiations
          commence upon written notice from one Party to the other Party.
        </p>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Binding Arbitration
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          If the parties are unable to resolve the dispute through informal
          negotiation, the dispute shall be finally resolved by arbitration in
          accordance with the United Nations Commission on International Trade
          Law Arbitration Rules in force at the time of commencement of the
          arbitration. The number of arbitrators shall be three (3). The seat,
          or legal place, of arbitration shall be Kanpur, India. The language
          of the proceedings shall be English. The governing law of these Legal
          Terms shall be substantive law of India.
        </p>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Restrictions
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          The Parties agree that any arbitration shall be limited to the
          Dispute between the Parties individually. To the full extent
          permitted by law, (a) no arbitration shall be joined with any other
          proceeding; (b) there is no right or authority for any Dispute to be
          arbitrated on a class-action basis or to utilize class action
          procedures; and (c) there is no right or authority for any Dispute to
          be brought in a purported representative capacity on behalf of the
          general public or any other persons.
        </p>
        <h3 className="text-sm font-medium text-slate-200 mt-4 mb-2">
          Exceptions to Informal Negotiations and Arbitration
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          The Parties agree that the following Disputes are not subject to the
          above provisions concerning informal negotiations binding arbitration:
          (a) any Disputes seeking to enforce or protect, or concerning the
          validity of, any of the intellectual property rights of a Party; (b)
          any Dispute related to, or arising from, allegations of theft,
          piracy, invasion of privacy, or unauthorized use; and (c) any claim
          for injunctive relief.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          17. Corrections
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          There may be information on the Services that contains typographical
          errors, inaccuracies, or omissions, including descriptions, pricing,
          availability, and various other information. We reserve the right to
          correct any errors, inaccuracies, or omissions and to change or
          update the information on the Services at any time, without prior
          notice.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          18. Disclaimer
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          THE SERVICES ARE PROVIDED ON AN AS-IS AND AS-AVAILABLE BASIS. YOU
          AGREE THAT YOUR USE OF THE SERVICES WILL BE AT YOUR SOLE RISK. TO THE
          FULLEST EXTENT PERMITTED BY LAW, WE DISCLAIM ALL WARRANTIES, EXPRESS
          OR IMPLIED, IN CONNECTION WITH THE SERVICES AND YOUR USE THEREOF,
          INCLUDING, WITHOUT LIMITATION, THE IMPLIED WARRANTIES OF
          MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          WE MAKE NO WARRANTIES OR REPRESENTATIONS ABOUT THE ACCURACY OR
          COMPLETENESS OF THE SERVICES' CONTENT OR THE CONTENT OF ANY WEBSITES
          OR MOBILE APPLICATIONS LINKED TO THE SERVICES AND WE WILL ASSUME NO
          LIABILITY OR RESPONSIBILITY FOR ANY ERRORS, MISTAKES, OR INACCURACIES
          OF CONTENT AND MATERIALS.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          19. Limitations of Liability
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          IN NO EVENT WILL WE OR OUR DIRECTORS, EMPLOYEES, OR AGENTS BE LIABLE
          TO YOU OR ANY THIRD PARTY FOR ANY DIRECT, INDIRECT, CONSEQUENTIAL,
          EXEMPLARY, INCIDENTAL, SPECIAL, OR PUNITIVE DAMAGES, INCLUDING LOST
          PROFIT, LOST REVENUE, LOSS OF DATA, OR OTHER DAMAGES ARISING FROM
          YOUR USE OF THE SERVICES, EVEN IF WE HAVE BEEN ADVISED OF THE
          POSSIBILITY OF SUCH DAMAGES.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          20. Indemnification
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          You agree to defend, indemnify, and hold us harmless, including our
          subsidiaries, affiliates, and all of our respective officers, agents,
          partners, and employees, from and against any loss, damage, liability,
          claim, or demand, including reasonable attorneys' fees and expenses,
          made by any third party due to or arising out of: (1) use of the
          Services; (2) breach of these Legal Terms; (3) any breach of your
          representations and warranties set forth in these Legal Terms; (4)
          your violation of the rights of a third party, including but not
          limited to intellectual property rights; or (5) any overt harmful act
          toward any other user of the Services with whom you connected via the
          Services.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          21. User Data
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We will maintain certain data that you transmit to the Services for
          the purpose of managing the performance of the Services, as well as
          data relating to your use of the Services. Although we perform
          regular routine backups of data, you are solely responsible for all
          data that you transmit or that relates to any activity you have
          undertaken using the Services. You agree that we shall have no
          liability to you for any loss or corruption of any such data, and you
          hereby waive any right of action against us arising from any such
          loss or corruption of such data.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          22. Electronic Communications, Transactions, and Signatures
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Visiting the Services, sending us emails, and completing online forms
          constitute electronic communications. You consent to receive
          electronic communications, and you agree that all agreements, notices,
          disclosures, and other communications we provide to you
          electronically, via email and on the Services, satisfy any legal
          requirement that such communication be in writing. YOU HEREBY AGREE
          TO THE USE OF ELECTRONIC SIGNATURES, CONTRACTS, ORDERS, AND OTHER
          RECORDS, AND TO ELECTRONIC DELIVERY OF NOTICES, POLICIES, AND
          RECORDS OF TRANSACTIONS INITIATED OR COMPLETED BY US OR VIA THE
          SERVICES.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          23. California Users and Residents
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          If any complaint with us is not satisfactorily resolved, you can
          contact the Complaint Assistance Unit of the Division of Consumer
          Services of the California Department of Consumer Affairs in writing
          at 1625 North Market Blvd., Suite N 112, Sacramento, California
          95834 or by telephone at (800) 952-5210 or (916) 445-1254.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          24. Miscellaneous
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          These Legal Terms and any policies or operating rules posted by us on
          the Services or in respect to the Services constitute the entire
          agreement and understanding between you and us. Our failure to
          exercise or enforce any right or provision of these Legal Terms shall
          not operate as a waiver of such right or provision. These Legal Terms
          operate to the fullest extent permissible by law. We may assign any
          or all of our rights and obligations to others at any time. We shall
          not be responsible or liable for any loss, damage, delay, or failure
          to act caused by any cause beyond our reasonable control.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          25. Contact Us
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          In order to resolve a complaint regarding the Services or to receive
          further information regarding use of the Services, please contact us
          at:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li><b>API Autopsy</b></li>
          <li>145B Pardewanpur Lal Bangla, Kanpur, Uttar Pradesh 208007, India</li>
          <li><b>Phone:</b> +917905272310</li>
          <li><b>Email:</b> adarshpawaiya345@gmail.com</li>
        </ul>
      </div>

      <div className="mt-8 pt-6 border-t border-[#1a1f2c] flex items-center justify-between text-xs text-slate-500 font-mono">
        <Link href="/dashboard" className="hover:text-slate-300 transition-colors">
          ← Back to Dashboard
        </Link>
        <Link
          href="/privacy"
          className="hover:text-slate-300 transition-colors"
        >
          Privacy Policy →
        </Link>
      </div>
    </div>
  );
}