import Nav from '@/components/Nav'
import Footer from '@/components/Footer'

export const metadata = {
  title: 'Privacy Policy – Green Streets Initiative',
  description: 'How Shift by Green Streets Initiative collects, uses, stores, and protects your personal information.',
}

export default function PrivacyPage() {
  return (
    <>
      <Nav variant="light" />
      <main className="bg-cream pt-[60px]">
        <article className="mx-auto max-w-[720px] px-6 py-8 lg:py-10">
          {/* Header */}
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">Legal</p>
          <h1 className="font-serif text-[clamp(2.5rem,6vw,4.25rem)] font-normal leading-[1.02] tracking-[-0.01em] text-navy">
            Privacy Policy
          </h1>
          <p className="mt-4 text-[15px] text-ink-soft">
            Shift by Green Streets Initiative &middot; Last updated November 2026
          </p>
          <p className="mt-1 text-[15px] text-ink-soft">
            Contact: <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>
          </p>

          <hr className="my-10 border-navy/10" />

          {/* Content */}
          <div className="privacy-content space-y-10">
            <Section title="Who We Are">
              <P>
                Shift is a mobile application operated by Green Streets Initiative
                (&ldquo;GSI,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;),
                a nonprofit organization dedicated to helping people shift trips to healthier,
                cheaper, cleaner alternatives &mdash; and measuring the impact, trip by trip,
                community by community.
              </P>
              <P>
                This Privacy Policy explains how we collect, use, disclose, store, retain, and
                protect personal information when you use the Shift app, the Green Streets
                Initiative website, and related services, features, programs, challenges,
                leaderboards, rewards, communications, and community campaigns.
              </P>
              <P>
                By using Shift, the website, or any related service, you accept the practices
                described in this Privacy Policy.
              </P>
              <P>
                If you do not agree with this Privacy Policy, please do not use Shift, the
                website, or our related services.
              </P>
            </Section>

            <Section title="What Information We Collect">
              <P>
                We collect information directly from you, automatically from your device when you
                use Shift or our website, from your participation in programs, campaigns,
                competitions, rewards, and challenges, and from service providers or program
                partners that help us operate Shift.
              </P>
              <P>
                Some information Shift uses can be sensitive because of what it may reveal about
                you, including precise location data, saved locations, inferred route profile
                data, and information about minors or students where applicable.
              </P>
              <P>
                We use that information only to provide and protect Shift, operate the features
                described in this Privacy Policy, comply with law, or for another purpose we
                disclose to you.
              </P>
            </Section>

            <Section title="Location Data">
              <P>
                With your device permission, Shift may access precise GPS location in the
                background, including when the app is not open or in active use, because automatic
                trip detection depends on location access.
              </P>
              <P>
                We use location data to detect when you complete a trip by foot, bike, transit, or
                vehicle so that trips can be logged automatically without manual input.
              </P>
              <P>We collect:</P>
              <Ul>
                <li>GPS coordinates during detected trips</li>
                <li>Trip start and end points during trip detection and processing</li>
                <li>Distance and duration of each trip</li>
                <li>Detected travel mode (walking, cycling, transit, or vehicle)</li>
              </Ul>
              <P>We also may collect or derive:</P>
              <Ul>
                <li>Device permission status for location services</li>
                <li>General neighborhood, route, or area information used to support trip classification and impact calculations</li>
                <li>Technical metadata needed to process a trip, such as timestamps, device operating system, and app version</li>
              </Ul>
              <P>
                Location data is used to identify completed trips. For each trip we keep where it
                started and ended and the path it took, along with its mode, distance, duration,
                timestamp, and related impact metrics, as described under Trip Records. Location
                readings taken outside a trip are not kept as a continuous location history.
              </P>
              <P>
                Raw GPS readings may also be processed on-device, in transit, or temporarily in
                our systems as needed for trip detection, debugging, security, fraud prevention,
                or service operation.
              </P>
            </Section>

            <Section title="Motion and Activity Data">
              <P>
                We use your device&apos;s accelerometer and motion sensors, along with the
                device&apos;s activity recognition capabilities, to classify your travel mode.
                This data is used only for trip detection and is not stored independently of
                trip records.
              </P>
            </Section>

            <Section title="Health App Data (Apple Health and Health Connect)">
              <P>
                If you turn on workout import in Shift&apos;s settings, Shift reads workouts you
                have recorded with Apple Health (iOS) or Health Connect (Android): the workout
                type (walking, running, hiking or cycling), its start and end time, its distance,
                and the first and last point of its route. We do not read heart rate, steps,
                sleep, or any other health data, and we never write to Apple Health or Health
                Connect.
              </P>
              <P>
                We use this data for one purpose: to find walks, runs and rides that Shift&apos;s
                automatic trip detection missed and offer them to you as trips. A workout that
                no Shift trip already covers is added to your trip list as an unconfirmed trip,
                for you to confirm or remove; a confirmed workout becomes an ordinary trip
                record, treated as described under Trip Records. When you remove one, the trip
                is deleted; we keep a short note that it wasn&apos;t a trip, with its start and
                end points, so trip detection can learn from it. Health app data is never sold,
                shared with advertisers, or used for advertising.
              </P>
              <P>
                You can turn workout import off at any time in Shift&apos;s settings, or revoke
                Shift&apos;s access in the Apple Health or Health Connect app. Trips you already
                confirmed stay in your history until you delete them or delete your account.
              </P>
            </Section>

            <Section title="Account Information">
              <P>When you create an account, we collect:</P>
              <Ul>
                <li>Your name and email address</li>
                <li>Authentication credentials (stored securely; passwords are never stored in plaintext)</li>
                <li>Optional profile information such as your neighborhood or school/employer affiliation</li>
              </Ul>
              <P>
                We may also collect communications you send to us, support requests, privacy
                questions or requests, feedback, and similar information when you contact us for
                any reason.
              </P>
              <P>
                You are responsible for keeping your account credentials secure and for contacting
                us promptly if you believe your account has been compromised.
              </P>
            </Section>

            <Section title="Trip Records">
              <P>For each detected or manually logged trip, we store:</P>
              <Ul>
                <li>Date and time</li>
                <li>Trip mode (walk, bike, transit, car)</li>
                <li>Distance</li>
                <li>Where the trip started and ended, and the path it took</li>
                <li>The neighborhood and town where it started and ended</li>
                <li>Calculated impact metrics (CO&#8322; avoided, estimated cost savings, calories burned)</li>
              </Ul>
              <P>
                Start and end points and paths are used to show your trips on a map, recognize
                trips between your saved places, classify transit trips, and count trips by
                neighborhood and town. They are kept for as long as your account is active and are
                deleted when you delete the trip or your account, as described under Data
                Retention.
              </P>
            </Section>

            <Section title="Competition and Community Data">
              <P>
                If you join a challenge or leaderboard, we store your participation, scores, and
                rankings associated with that competition. Your display name and aggregate stats
                may be visible to other participants depending on the competition&apos;s
                visibility settings.
              </P>
            </Section>

            <Section title="Usage Data">
              <P>
                We collect standard app and website usage data, including crash reports, feature
                interactions, performance diagnostics, device and browser information, IP address,
                access times, pages or screens viewed, and similar technical information.
              </P>
              <P>
                We use this information to operate, secure, troubleshoot, analyze, and improve
                Shift and the website.
              </P>
              <P>
                Where practical, diagnostic and usage data is separated from precise location and
                trip history, but some technical data may be associated with your account when
                needed to provide support, maintain security, investigate errors, or comply
                with law.
              </P>
            </Section>

            <Section title="Route Profile (inferred, not declared)">
              <P>
                To power transit trip classification and streak protection, Shift builds an
                inferred route profile from your trip history after you have completed at least
                10 trips. This profile stores:
              </P>
              <Ul>
                <li>Approximate home area (centroid of your morning trip start points &mdash; not a precise address)</li>
                <li>Approximate work area (centroid of your morning trip end points &mdash; not a precise address)</li>
                <li>Nearby MBTA stops and typical routes inferred from your trip patterns</li>
              </Ul>
              <P>
                This profile is <strong>never based on information you enter manually</strong>{' '}
                &mdash; it is derived entirely from your trip history. It is deleted when you
                delete your account, and you can view and delete it at any time in app settings.
              </P>
            </Section>

            <Section title="Shift Assistant">
              <P>
                The Shift app includes an optional assistant that answers questions about getting
                around and about your own Shift activity.
              </P>
              <P>
                To answer, it reads your question, your saved places, your recent trips (times,
                how far and how you traveled, and &ldquo;Home&rdquo; or &ldquo;Work&rdquo;, not map points),
                your points, badges and rewards, your challenges and groups (your own count and
                place, never other people&apos;s names), the commute benefits your employer set up in
                Shift, if it offers Shift&apos;s commute program, the plans Shift made for MBTA
                closures on your trips, the drives Shift found you make often with the ways it found
                to compare, the answers you gave in the app about your car&apos;s costs, your switch plan,
                streaks, personal bests and Shift level, and your phone&apos;s location when
                you allow it, rounded to about 100 meters. It saves a place, changes a setting or signs you up for
                a ride only after you tap the button on its card.
              </P>
              <P>
                If you ask it to sign you up for a Shift group ride or walk and tap the button, it
                joins you to that ride and marks your answer for that date, as tapping Going in the
                app does. The ride&apos;s organizer sees your name and your answer.
              </P>
              <P>
                If you tap Remind me for a trip, we keep its start, destination and time with that
                conversation. We send the reminder, then look at your trips from around that time
                for one that starts or ends near those places, to tell you it counted. Deleting the
                conversation deletes the reminder.
              </P>
              <P>
                If you tap Remember on a note the assistant offers, such as &ldquo;I have an
                e-bike&rdquo;, it keeps that note for your later conversations. You can see
                and delete your notes on the assistant&apos;s What I remember screen (in the latest
                version of the app). A note is deleted when you delete it there or ask the assistant
                to forget it, when you delete your account, or 12 months after you last used the
                assistant.
              </P>
              <P>
                If you attach a picture, such as a screenshot, the assistant looks at it to answer
                you. It is stored privately with that conversation and deleted with it. If you
                report a problem, the Green Streets team sees the picture with your report. If you
                share a Ride with GPS route link, we read that public route from Ride with GPS to
                answer you.
              </P>
              <P>
                Your questions and what the assistant looks up to answer them are processed by
                Anthropic, which provides the AI model, and places and transit directions are
                looked up with Google Maps Platform, as described under With Service Providers.
              </P>
              <P>
                GSI staff may read conversations to fix problems and improve the assistant.
                Conversations are deleted 12 months after your last message, and when you delete
                your account. You can delete a conversation, or all of them, from the assistant
                in the app, or by contacting <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>.
              </P>
              <P>
                On this website, the Commute Advisor can show an Ask about this trip box under
                your plan. To answer, it sends your question, your last few questions in that box
                and the plan on your screen (your start and destination rounded to about 100
                meters, your arrival time and the ways compared) to Anthropic, and looks up
                transit, weather and places as above. We don&apos;t save what you type or the
                answers. To keep the box to a few questions a day per visitor, we count questions
                by a random number stored in your browser and a scrambled form of your internet
                address that can&apos;t be turned back into it, and delete those counts after 400 days.
              </P>
              <P>
                More detail is in{' '}
                <a href="/shift/assistant-data" className="font-semibold text-forest underline-offset-4 hover:underline">The Shift assistant and your data</a>.
              </P>
            </Section>

            <Section title="Saved Locations">
              <P>
                Saved locations are visible only to you within your account.
              </P>
              <P>
                We do not disclose saved locations to other Shift users, employers, schools,
                sponsors, or rewards partners without your explicit consent.
              </P>
              <P>
                Saved locations may be processed by our service providers as necessary to provide,
                host, secure, and support Shift, and may be disclosed if required by law or valid
                legal process.
              </P>
              <P>
                You can view, edit, or delete your saved locations at any time in app settings.
              </P>
              <P>
                Saved locations are deleted when you delete your account, subject to ordinary
                backup cycles, legal obligations, security needs, or other limited retention
                permitted by applicable law.
              </P>
            </Section>

            <Section title="Finding Someone to Go With">
              <P>
                You can sign up to find someone to bike or take the bus or train with the first
                time, to offer to go with someone the first time they bike or take the bus or train,
                to find someone to walk with, or to find a carpool partner. When you do, we use your
                saved Home, your saved Work or School (or the place you tell us about), the days and
                times you give us, and your recent trips between those places to suggest another
                member. We use your Home only to measure how far you live from other members. We
                never show your address to anyone, except as described below for a carpool pickup.
                We only do this after you sign up, and you can stop at any time.
              </P>
              <P>Before you both say yes, the other person sees:</P>
              <Ul>
                <li>your first name, and your profile photo if your profile is public;</li>
                <li>
                  about how many miles apart your homes are, and how many miles apart your
                  destinations are;
                </li>
                <li>
                  how you get around (bike, bus or train, scooter, or walking) and which one you use
                  most;
                </li>
                <li>your usual days and times, and the languages you said you speak;</li>
                <li>when you joined Shift, and your Shift status;</li>
                <li>any workplace, school or neighborhood group you both belong to.</li>
              </Ul>
              <P>
                If you signed up to find someone to go with you, the person who offered to go with
                you also sees how long your trip is and the towns it starts and ends in. If you
                offered to go with someone, they also see how many trips you made by bike, bus,
                train or scooter in the last 60 days. For a carpool, they see whether you&apos;d
                drive or ride along, when you get to work, and how many extra minutes picking up and
                dropping off would add to the drive.
              </P>
              <P>
                Only if you both say yes do you each see the other&apos;s email, last initial, and,
                if you belong to a workplace in Shift, its name. You can also choose to add a phone
                number to one match so the other person can text you. We delete it when the match
                ends.
              </P>
              <P>
                The other person never sees your home address, with one exception: in a carpool, if
                you are the rider and you offer your home as the pickup spot, the driver sees it
                once you both confirm the pickup plan.
              </P>
              <P>
                When you plan a first trip with the person who offered to go with you, Shift
                suggests public places to meet and to finish, like the nearest T station, so
                neither of you has to share a home or work address. For a walk, either of you can
                pick a public place to meet. If you choose, you can share your live location with
                the other person around the meeting time (from 15 minutes before a first trip until
                30 minutes after, or around a carpool pickup) so you can find each other. You see
                their location only if you share yours, and sharing stops automatically soon after you
                meet. To record whether you went together, Shift compares your recorded trip with
                theirs.
              </P>
              <P>
                To help people find each other, Shift may tell a member nearby how many people near
                them signed up to find someone to go with, or offered to go with someone. That
                message is a number only: it never includes your name, photo or where you live.
              </P>
              <P>
                Your feedback after a trip and any problem you report go only to the Green Streets
                team. Employers never see who signed up or who was matched.
              </P>
            </Section>

            <Section title="What Moves Us Campaign Data">
              <P>
                If you choose to participate in a What Moves Us community storytelling campaign,
                we collect the following additional data:
              </P>
              <Ul>
                <li>Short video or audio recordings of your responses to campaign prompts</li>
                <li>Your consent acknowledgment and the date it was given</li>
                <li>Which campaign prompts you responded to and whether you skipped any</li>
              </Ul>
              <P>
                <strong>How this data is used:</strong> Your recordings may be shared publicly on
                a Green Streets Initiative webpage and may be provided to the organization that
                commissioned the campaign, such as a municipality, transportation planning agency,
                or similar planning organization, as described in the campaign-specific consent
                terms shown to you before you record anything.
              </P>
              <P>
                Because video or audio recordings may include your image, voice, statements, or
                other identifying characteristics, recordings may be identifiable even when
                related reports use aggregated or anonymized themes.
              </P>
              <P>
                You will be shown the specific sharing, publication, and deletion terms for each
                campaign before you submit any recording.
              </P>
              <P>
                <strong>Retention:</strong> Campaign recordings are retained for the duration of
                the project for which they were collected, typically 12&ndash;24 months, unless a
                shorter or longer period is disclosed in the campaign-specific consent terms or
                required by law. You may withdraw consent and request deletion of your recordings
                at any time in app settings or by contacting{' '}
                <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>,
                subject to legal, archival, operational, or already-published materials that
                cannot reasonably be withdrawn.
              </P>
              <P>
                <strong>What is never shared:</strong> Your individual trip data, Shift Rate, or
                location history is never included in What Moves Us deliverables. Campaign
                participation data is kept entirely separate from your trip and competition
                records.
              </P>
            </Section>

            <Section title="How We Use Your Data">
              <P>
                We use your information primarily to operate, provide, maintain, secure,
                personalize, analyze, and improve Shift, the website, and related services, and
                to fulfill the purposes for which you provided the information.
              </P>
              <Ul>
                <li><strong>Trip detection and logging:</strong> Location and motion data is used to detect when you complete a trip and classify the mode of travel.</li>
                <li><strong>Impact calculation:</strong> Trip records are used to calculate your personal environmental and financial impact metrics.</li>
                <li><strong>Community features:</strong> Aggregate trip data is used to power neighborhood leaderboards, school and employer challenges, and community impact dashboards.</li>
                <li><strong>Notifications:</strong> We use your trip patterns to send relevant nudges, milestone alerts, streak notifications, and weekly summaries.</li>
                <li><strong>App improvement:</strong> Usage and diagnostic data is used to fix bugs, improve accuracy, and develop new features.</li>
                <li><strong>Transit trip classification:</strong> For trips where your movement pattern matches a vehicle speed, we compare your route against real-time MBTA vehicle position data to automatically classify the trip as bus, subway, or commuter rail.</li>
                <li><strong>Streak protection:</strong> If a significant MBTA service disruption is active on your typical transit route, we may use your inferred route profile to automatically protect your active streak.</li>
                <li><strong>Account administration:</strong> We use account information to create and manage accounts, authenticate users, provide support, respond to requests, and maintain account security.</li>
                <li><strong>Fraud prevention and integrity:</strong> We use information to detect false or fabricated trips, leaderboard manipulation, misuse of XP, tiers, rewards, offers, discount codes, unauthorized account access, and other potential fraud, illegal activity, or violations of our terms.</li>
                <li><strong>Legal compliance:</strong> We may use information to comply with applicable law, regulation, court order, subpoena, legal process, tax obligation, or law enforcement request.</li>
                <li><strong>Service providers:</strong> We may use and disclose information to service providers that help us host, operate, secure, analyze, maintain, and improve Shift and related services.</li>
                <li><strong>Aggregated and anonymized reporting:</strong> We may anonymize or aggregate information so that it no longer identifies you, and we may use and disclose that anonymized or aggregated information for reporting, research, community impact measurement, partner reporting, grant reporting, planning, and other lawful purposes.</li>
                <li><strong>Program administration:</strong> We may use information to administer challenges, competitions, rewards, partner offer access or use, school and employer programs, What Moves Us campaigns, and related program terms.</li>
              </Ul>
              <P>
                We do not sell your personal information, use your personal information for
                targeted advertising, or use your personal information for third-party
                advertising.
              </P>
              <P>
                We do not share individual trip records, precise location history, saved locations,
                or inferred route profile data with employers, schools, sponsors, rewards partners,
                or other third parties without your explicit consent, except as described in this
                Privacy Policy or required by law. We do not share your personal Shift Rate with
                schools, sponsors, or rewards partners without your explicit consent. If you join
                your employer&apos;s group, your employer sees the information described under
                &ldquo;With Employers&rdquo; below, including your Shift Rate.
              </P>
              <P>
                If we materially change how we collect, use, share, or retain personal
                information, we will update this Privacy Policy and provide notice when
                appropriate.
              </P>
            </Section>

            <Section title="How We Share Your Information">
              <P>
                We share personal information as described in this Privacy Policy, as directed or
                consented to by you, as needed to provide Shift and related services, or as
                otherwise permitted or required by law.
              </P>

              <H3>With Other Shift Users</H3>
              <P>
                Your display name and aggregate impact stats may be visible to other users within
                shared competitions or community leaderboards, based on the visibility settings of
                those competitions. Private competitions (e.g., school or employer challenges) are
                only visible to verified participants.
              </P>

              <H3>With Service Providers</H3>
              <P>
                We use a limited number of third-party service providers to operate the app:
              </P>
              <Ul>
                <li><strong>Supabase</strong> (database and authentication infrastructure): Your account and trip data is stored in Supabase&apos;s secure cloud infrastructure.</li>
                <li><strong>Expo / EAS</strong> (app delivery and updates): Used to deliver the app and push over-the-air updates.</li>
                <li><strong>Push notification services</strong> (Apple APNs / Google FCM): Used to deliver notifications to your device. These services receive your device token but not your location or trip data.</li>
                <li><strong>Anthropic</strong> (the AI behind the Shift assistant): Receives your questions to the assistant and what it looks up to answer them. Under its terms, Anthropic doesn&apos;t use this to train its models.</li>
                <li><strong>Google Maps Platform:</strong> Finds places and plans transit for the Shift assistant and the Around You map. It receives the places involved, not your name or email.</li>
                <li><strong>MBTA API or transit-data providers:</strong> Used to compare trip patterns against transit data for transit trip classification and service disruption features.</li>
                <li><strong>Analytics, diagnostics, and infrastructure providers:</strong> Used to understand app performance, diagnose crashes, maintain security, and improve functionality.</li>
              </Ul>
              <P>
                Our service providers are authorized to use personal information only as needed to
                provide services to us and must handle personal information in accordance with
                applicable law and our instructions.
              </P>
              <P>
                Where appropriate, we enter into contracts requiring service providers to keep
                personal information confidential and not use it for purposes other than
                performing services for us.
              </P>

              <H3>With Sponsors and Partners</H3>
              <P>
                For most access-based partner offers, we do not provide the partner with
                individual location history, saved locations, inferred route profile data, trip
                records, or personal Shift Rate.
              </P>
              <P>
                If a reward, offer, or benefit requires verification, fulfillment, fraud
                prevention, customer support, or user-requested assistance, we may share only the
                limited information reasonably necessary for that purpose, such as an access
                confirmation, discount code status, offer activity, first name, or redemption
                details where applicable.
              </P>
              <P>
                We may share more information with a sponsor or partner only with your explicit
                consent or as required by law.
              </P>

              <H3>With Employers</H3>
              <P>
                Joining your employer&apos;s group in Shift, with an invite code, a join link, or
                your work email, is voluntary. The people who run your employer&apos;s program can
                see the following about you, by name, for the last 7 days, the last 30 days, or
                all time, and can download it as a spreadsheet:
              </P>
              <Ul>
                <li>Your display name, profile photo, and the date you joined</li>
                <li>How many trips you took, and how many of them were walking, biking, transit, or other active trips</li>
                <li>Your Shift Rate (the share of your trips that were active trips)</li>
                <li>The miles you shifted and the CO2 emissions those trips avoided</li>
                <li>If your employer funds rewards, the rewards you received</li>
              </Ul>
              <P>
                Your employer does not see where you go. It does not receive your trip routes or
                maps, GPS locations, trip start or end points, saved locations such as your home,
                or inferred route profile data.
              </P>
              <P>
                You can leave your employer&apos;s group at any time in the app. When you leave, you
                no longer appear in your employer&apos;s list of members.
              </P>

              <H3>With Schools</H3>
              <P>
                If you join a school challenge using an invite code, your participation is
                voluntary, and your aggregate trip counts and impact statistics may be included in
                reports provided to that school.
              </P>
              <P>
                These reports contain only anonymized or aggregated data unless you have explicitly
                opted in to individual attribution.
              </P>
              <P>
                Schools do not receive individual trip data, location information, saved
                locations, inferred route profile data, or your personal Shift Rate without your
                explicit consent.
              </P>

              <H3>Legal Requirements</H3>
              <P>
                We may disclose your information if required to do so by law, regulation, or valid
                legal process, or to protect the rights and safety of GSI, our users, or the
                public.
              </P>

              <H3>Business / Organizational Transfer</H3>
              <P>
                We may disclose or transfer personal information in connection with a merger,
                divestiture, restructuring, reorganization, dissolution, asset transfer, program
                transition, or similar transaction involving some or all of GSI&apos;s assets or
                operations, subject to applicable law.
              </P>

              <H3>Aggregated and Anonymized Data</H3>
              <P>
                We may use and disclose information that has been aggregated or anonymized so that
                it no longer identifies you for any lawful purpose, including community impact
                reporting, research, planning, partner reporting, grant reporting, and public
                communications.
              </P>
            </Section>

            <Section title="Data Retention">
              <P>
                We keep personal information for as long as reasonably necessary for the purposes
                for which it was collected, including to provide Shift, maintain your account,
                administer XP, tier status, rewards, offer activity, competitions, challenges,
                campaigns, and programs, comply with legal obligations, resolve disputes, enforce
                agreements, protect security, and maintain accurate business records.
              </P>
              <Ul>
                <li><strong>Active account:</strong> Trip records and account data are retained for as long as your account is active.</li>
                <li><strong>Account deletion:</strong> When you delete your account, your personal data, including name, email, saved locations, inferred route profile, and location-derived trip records, is deleted or de-identified from active systems within 30 days, unless a longer period is required or permitted by law, security needs, backup cycles, dispute resolution, fraud prevention, or limited operational needs described in this Privacy Policy. Anonymized or aggregated data may be retained for reporting, research, planning, partner reporting, grant reporting, and community impact measurement because it no longer identifies you.</li>
                <li><strong>Inactive accounts:</strong> Accounts with no activity for 24 consecutive months may be deactivated and data deleted, with prior notice sent to your registered email.</li>
                <li><strong>XP, rewards, and offer activity:</strong> Your XP or tier status, reward history, offer access history, and related records are deleted or de-identified when you delete your account, subject to ordinary backup cycles, legal obligations, fraud prevention, tax or accounting requirements, dispute resolution, and program, sponsor, or partner reporting needs. Aggregate or anonymized counts may be retained for program reporting, sponsor reporting, partner reporting, grant reporting, research, planning, and community impact measurement because they no longer identify you.</li>
                <li><strong>Route profile:</strong> Your inferred route profile is deleted within 30 days of account deletion.</li>
                <li><strong>Assistant conversations:</strong> Deleted 12 months after your last message in a conversation, or sooner when you delete them or your account.</li>
              </Ul>
            </Section>

            <Section title="Cookies and Other Tracking Technologies">
              <P>
                Our website and app may use cookies, pixels, SDKs, device identifiers, analytics
                tools, and similar tracking technologies to operate our services, maintain
                security, remember preferences, analyze functionality and performance, understand
                usage, and improve user experience.
              </P>
              <P>
                Strictly necessary technologies help us provide core functionality, such as
                account login, security, app functionality, and service operation.
              </P>
              <P>
                Analytics and performance technologies help us understand how users interact with
                the website or app and improve the way our services work.
              </P>
              <P>
                Functionality technologies may help us remember preferences or personalize app or
                website features.
              </P>
              <P>
                We do not use cookies or tracking technologies to sell personal information or
                serve targeted advertising.
              </P>
              <P>
                If our practices change, we will update this Privacy Policy before using cookies
                or similar technologies for targeted advertising.
              </P>
              <P>
                You can usually set your browser to block or restrict cookies, but some cookies or
                similar technologies may be necessary for the website or app to function properly.
              </P>
            </Section>

            <Section title="Your Privacy Choices and Account Controls">
              <P>You can manage many privacy choices directly in Shift:</P>
              <Ul>
                <li><strong>Account information:</strong> You may view and update certain account information in the app.</li>
                <li><strong>Location permissions:</strong> You may revoke background location permission at any time in your device settings. Revoking background location permission will disable automatic trip detection, but you may still be able to use Shift to log trips manually.</li>
                <li><strong>Saved locations:</strong> You may view, edit, or delete saved locations in app settings.</li>
                <li><strong>Assistant conversations:</strong> You may delete a conversation, or all of them, from the assistant in the app, or by contacting <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>.</li>
                <li><strong>Inferred route profile:</strong> You may view and delete your inferred route profile in app settings.</li>
                <li><strong>Notifications:</strong> You may adjust or disable notifications in the app&apos;s notification settings or in your device settings.</li>
                <li><strong>Account deletion:</strong> You may delete your account in the app or by contacting <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>. When you delete your account, we delete or de-identify personal information associated with your account as described in the Data Retention section.</li>
                <li><strong>What Moves Us recordings:</strong> If you participate in a What Moves Us campaign, you may withdraw consent and request deletion of your recordings as described in the campaign-specific consent terms and in this Privacy Policy.</li>
                <li><strong>Marketing communications:</strong> You may opt out of marketing-related emails or text messages as described in the Marketing Emails and SMS/Text Messages section.</li>
              </Ul>
              <P>
                You may also contact us at{' '}
                <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>{' '}
                to ask questions about your information, request help accessing or deleting your
                account, or raise a privacy concern.
              </P>
              <P>
                We may need to verify your identity before helping with account access, deletion,
                or other account-specific requests. We will review and respond to privacy
                questions and requests within a reasonable time. We will follow privacy laws
                applicable to us. If we cannot complete a request, we will explain why when
                appropriate.
              </P>
            </Section>

            <Section title="Marketing Emails and SMS/Text Messages">
              <P>
                You may opt out of marketing-related emails by following the unsubscribe
                instructions in any marketing or promotional email you receive or by
                contacting{' '}
                <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>.
              </P>
              <P>
                If we send marketing SMS/text messages and you no longer want to receive them, you
                may opt out by replying &ldquo;STOP&rdquo; or by following any other opt-out
                instructions provided in the message.
              </P>
              <P>
                Operational, transactional, safety, account, and service-related messages may
                still be sent where permitted by law.
              </P>
            </Section>

            <Section title="Children&apos;s Privacy">
              <P>
                You must be at least 13 years old to create a Shift account.
              </P>
              <P>
                If you are between 13 and 18, you confirm that you have permission from a parent
                or guardian to use the app.
              </P>
              <P>
                The Shift school program is designed for children under 13, but it operates
                through teacher, school administrator, or institutional accounts, not direct
                student accounts.
              </P>
              <P>
                Students under 13 should not create personal Shift accounts or interact with the
                app directly unless GSI has implemented and disclosed an appropriate consent and
                school authorization process.
              </P>
              <P>
                We do not knowingly collect personal information directly from children under 13
                without verifiable parental consent, school authorization, or another legally
                permitted basis.
              </P>
              <P>
                If you believe we have inadvertently collected personal information from a child
                under 13 without appropriate consent or authorization, please contact us
                immediately at{' '}
                <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>{' '}
                and we will take reasonable steps to delete the information or otherwise comply
                with applicable law.
              </P>
            </Section>

            <Section title="Security">
              <P>
                We use commercially reasonable physical, electronic, technical, and managerial
                safeguards designed to protect the information we collect.
              </P>
              <P>
                We use commercially reasonable security measures designed to protect your data,
                including:
              </P>
              <Ul>
                <li>Encrypted data storage, including encryption at rest provided by our infrastructure providers where applicable</li>
                <li>Row-level security on our database, designed to help ensure users can access only their own data</li>
                <li>Authentication tokens that expire and are rotated regularly</li>
              </Ul>
              <P>
                No method of transmission or storage is completely secure. We cannot guarantee
                absolute security, but we are committed to protecting your information using
                reasonable and appropriate measures.
              </P>
              <P>
                The transmission of information via the internet or through mobile applications is
                not completely secure, and any transmission of information is at your own risk.
                You are responsible for maintaining the confidentiality of your account credentials
                and for notifying us promptly if you believe your account has been compromised.
              </P>
            </Section>

            <Section title="Third-Party Websites and Services">
              <P>
                Shift and the website may include links to, integrations with, or data from
                third-party websites, platforms, APIs, services, app stores, notification services,
                and transit-data providers.
              </P>
              <P>
                Your use of third-party websites or services may be subject to those third
                parties&apos; own terms and privacy policies.
              </P>
              <P>
                We are not responsible for the privacy practices, content, accuracy, availability,
                or policies of third-party websites or services that we do not control.
              </P>
            </Section>

            <Section title="Accessibility">
              <P>
                We are committed to making this Privacy Policy accessible to everyone.
              </P>
              <P>
                To request this Privacy Policy in an alternative format, please contact us
                at{' '}
                <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>.
              </P>
            </Section>

            <Section title="Changes to This Policy">
              <P>
                We may update this Privacy Policy from time to time and we encourage you to review
                it regularly. If we make material changes, including material changes to how we
                collect, use, share, or retain location data, we will notify you through the app,
                by email, by posting a notice on our website, or by another reasonable method
                before the changes take effect when appropriate.
              </P>
              <P>
                Your continued use of Shift, the website, or related services after the effective
                date of an updated Privacy Policy means that you accept the updated Privacy Policy.
              </P>
              <P>
                If you do not agree with the updated Privacy Policy, you should stop using Shift,
                the website, and related services.
              </P>
            </Section>

            <Section title="Contact Us">
              <P>
                Green Streets Initiative<br />
                519 Somerville Ave, Ste 2, Box 103<br />
                Somerville, MA 02143<br />
                <a href="mailto:info@gogreenstreets.org" className="font-semibold text-forest underline-offset-4 hover:underline">info@gogreenstreets.org</a>
              </P>
              <P>
                If you have questions about this policy or how your data is handled, please reach
                out. We&apos;re a small team and we&apos;ll get back to you personally.
              </P>
            </Section>
          </div>
        </article>
      </main>
      <Footer variant="light" />
    </>
  )
}

/* ── Typography helpers ── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 font-serif text-[1.75rem] font-normal leading-[1.1] text-navy">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-6 mb-2 font-serif text-[1.375rem] leading-tight text-navy">{children}</h3>
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[1.0625rem] leading-[1.7] text-navy">{children}</p>
}

function Ul({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5 text-[1.0625rem] leading-[1.7] text-navy">{children}</ul>
}
