import type { PageData } from '@/cms/types'
import { illustration } from './assets'

export const foundationPages: PageData[] = [
  {
    path: '/',
    eyebrow: 'Mehre · Himachal Pradesh',
    title: 'A place to belong.',
    intro: 'In the Himalayan foothills, we envision a home where older people can find free care and good company.',
    description: 'Explore Aashrayalaya Seva Foundation’s vision for free elder care in Mehre, Barsar, Hamirpur, Himachal Pradesh.',
    ...illustration('H01'),
    sections: [
      {
        kind: 'pathways',
        title: 'How can we help?',
        items: [
          { title: 'Care & admissions', body: 'For you or someone close to you.', href: '/admissions' },
          { title: 'Plan a visit', body: 'Read about our location and visiting arrangements.', href: '/visit' },
          { title: 'Support our cause', body: 'Understand how charity makes free care possible.', href: '/support' },
        ],
      },
      {
        kind: 'editorial',
        title: 'The spirit of seva.',
        body: 'Seva means service freely given. For us, it begins with listening to an older person, learning what matters to them and making room for those things in the idea of home.',
        href: '/about',
        label: 'Our story',
        ...illustration('H07-01'),
      },
      {
        kind: 'care',
        title: 'Care in everyday life.',
        body: 'These are the priorities shaping our plans for the home.',
        items: [
          { title: 'Daily living', body: 'Space for your own things, familiar routines and privacy.' },
          { title: 'Food & company', body: 'Time to share a meal and a conversation.' },
          { title: 'Personal choice', body: 'A say in how you spend your day and what you join.' },
          { title: 'Family & community', body: 'Room for the relationships you already treasure.' },
        ],
        href: '/care',
        label: 'Explore our approach to care',
      },
      {
        kind: 'shelter',
        title: 'The meaning of home.',
        body: 'Home can mean a familiar view, a chair in the sun or someone who remembers how you take your tea. Those small comforts guide what we envision in Mehre.',
        href: '/life',
        label: 'Our vision for daily life',
        ...illustration('H05'),
      },
      {
        kind: 'notice',
        title: 'Considering a home for yourself or someone close?',
        body: 'Our mission is care without a resident fee. Admission criteria and availability are still being worked out. You can read what is known so far.',
        href: '/admissions',
        label: 'Read admission information',
      },
      {
        kind: 'links',
        title: 'Take part in the work.',
        items: [
          { title: 'Give your time', body: 'Learn about volunteering and how roles will be shared.', href: '/get-involved/volunteer' },
          { title: 'Work with the foundation', body: 'Find information for groups and organisations.', href: '/get-involved/partnership' },
          { title: 'Find contact information', body: 'See which enquiry channels are available.', href: '/contact' },
        ],
      },
    ],
  },
  {
    path: '/about',
    eyebrow: 'Our story',
    title: 'A home built on the spirit of seva.',
    intro: 'Aashrayalaya Seva Foundation is being established in Mehre, Barsar, in the Hamirpur district of Himachal Pradesh. Our purpose is to make dignified elder care possible without charging residents.',
    ...illustration('H01-ALT1'),
    sections: [
      {
        kind: 'editorial',
        title: 'What service means here',
        body: 'Needing help with daily life should leave room for the things that make a person feel like themselves. That might be speaking for yourself in a family conversation or having a quiet hour alone. Our plans begin with those choices.',
        href: '/mission',
        label: 'Read our mission',
      },
      {
        kind: 'notice',
        title: 'Where things stand',
        body: 'The foundation is developing its plans for the home. Care arrangements, staffing and admissions are still being worked out. We will share details as they are confirmed.',
        href: '/transparency',
        label: 'Foundation records and updates',
      },
    ],
  },
  {
    path: '/mission',
    ...illustration('H01-ALT3'),
    eyebrow: 'Our mission',
    title: 'Free care, with room for choice.',
    intro: 'We envision a home where an older person can feel safe, enjoy company and keep a say in their own life. Charity makes that commitment to free care possible.',
    sections: [
      {
        kind: 'editorial',
        title: 'Listening comes first',
        body: 'People have different ideas of a good day. We want the person seeking care to be heard in decisions about support, even when a relative or friend helps with the conversation.',
      },
      {
        kind: 'editorial',
        title: 'A welcome across beliefs',
        body: 'Our roots are in the tradition of seva, or selfless service. The home we envision welcomes different beliefs and leaves each person free to take part in cultural or spiritual activities as they choose.',
        href: '/life',
        label: 'Explore our vision for daily life',
      },
    ],
  },
  {
    path: '/care',
    eyebrow: 'Care & life',
    title: 'Care that respects the whole person.',
    intro: 'A meal shared with others, help with an everyday task and time to yourself can all be part of care. We are planning what the foundation can offer in Mehre.',
    sections: [
      {
        kind: 'notice',
        title: 'Care availability',
        body: 'The scope of care, staff arrangements and facilities are still being worked out. Families considering a placement will need confirmed information about the support available.',
        href: '/admissions',
        label: 'Read admission information',
      },
      {
        kind: 'care',
        title: 'What we are planning for',
        items: [
          { title: 'Everyday living', body: 'Privacy, personal belongings and help that fits each person’s routine.', href: '/care/daily-living' },
          { title: 'Meals and dietary needs', body: 'Enjoying food together is part of our vision. Menus and dietary arrangements still need to be confirmed.' },
          { title: 'Health and practical support', body: 'Staffing, the level of personal assistance and arrangements for health referrals are still under review.' },
          { title: 'Companionship', body: 'Conversation, shared interests and space to spend time quietly.', href: '/life' },
        ],
      },
      {
        kind: 'faq',
        title: 'Questions families ask',
        items: [
          { title: 'What is known about the rooms and accessibility?', body: 'Room arrangements, step-free access and bathroom facilities have yet to be confirmed.' },
          { title: 'Is there nursing or specialist care?', body: 'The foundation has yet to confirm nursing, specialist support or on-site medical services. Please take this into account when planning care.' },
          { title: 'Will residents pay a fee?', body: 'The foundation’s mission is to provide elder care without a resident fee, supported through charity.' },
        ],
      },
    ],
  },
  {
    path: '/care/daily-living',
    eyebrow: 'Planned care',
    title: 'Support with everyday living.',
    intro: 'Daily living means ordinary, personal things like getting ready for the day, keeping familiar belongings close and finding a comfortable place to eat.',
    sections: [
      {
        kind: 'editorial',
        title: 'The person’s own routine',
        body: 'Our aim is to understand what someone likes to do independently and where help would be welcome. The type of assistance and hours of support the home can offer are still being worked out.',
      },
      {
        kind: 'faq',
        title: 'Details to check before choosing a home',
        items: [
          { title: 'Can I bring my own belongings?', body: 'Details about room layouts, personal storage and belongings will be shared when the living arrangements are confirmed.' },
          { title: 'What if I need help moving around?', body: 'Access routes, bathrooms and the availability of assistance will need to be confirmed for your individual needs.' },
        ],
        href: '/care',
        label: 'See the care overview',
      },
    ],
  },
  {
    path: '/life',
    eyebrow: 'Life at Aashrayalaya',
    title: 'Life, in good company.',
    intro: 'We imagine a home where there is time for conversation over tea, a familiar celebration and an afternoon spent as you please.',
    ...illustration('H07-01'),
    sections: [
      {
        kind: 'editorial',
        title: 'A little room in the day',
        body: 'A shared meal or a moment outdoors can give a day its rhythm. We want older people to have company when they seek it and quiet when they prefer it. These are ideas for the home as it takes shape.',
        href: '/gallery',
        label: 'View the concept illustrations',
      },
      {
        kind: 'editorial',
        title: 'Keeping a connection',
        body: 'Family, friends and neighbours can give a place its sense of belonging. We hope to make space for those relationships. Visiting arrangements will be shared once they are confirmed.',
        href: '/visit',
        label: 'Read about visiting',
      },
    ],
  },
  {
    path: '/gallery',
    eyebrow: 'Gallery',
    title: 'A home imagined.',
    intro: 'These concept illustrations explore the feeling of home and the landscape that inspired the foundation. The people and settings are imagined.',
    sections: [
      {
        kind: 'gallery',
        title: 'Belonging',
        body: 'Concept illustration exploring the warmth of a home in the foothills.',
        ...illustration('H01-W'),
      },
      {
        kind: 'gallery',
        title: 'Companionship',
        body: 'Concept illustration inspired by the simple pleasure of spending time together.',
        ...illustration('H07-02'),
      },
      {
        kind: 'gallery',
        title: 'The foothills',
        body: 'Landscape concept inspired by the hills of Himachal Pradesh.',
        ...illustration('H02'),
      },
    ],
  },
  {
    path: '/stories',
    eyebrow: 'Stories & updates',
    title: 'News from the foundation.',
    intro: 'This is where we will share developments in the foundation’s work in Mehre.',
    sections: [
      {
        kind: 'stories',
        title: 'No stories published yet',
        body: 'While we prepare our first update, you can read how the foundation began and what we hope to offer.',
        href: '/about',
        label: 'Read our story',
      },
    ],
  },
  {
    path: '/events',
    eyebrow: 'Events',
    title: 'Community gatherings.',
    intro: 'Confirmed public events will appear here with their dates, location and details for anyone planning to attend.',
    sections: [
      {
        kind: 'stories',
        title: 'No events announced',
        body: 'If you are looking to arrange an individual visit, you can check the current visiting information.',
        href: '/visit',
        label: 'Read about visiting',
      },
    ],
  },
]
