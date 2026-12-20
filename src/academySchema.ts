import { HOME_UPDATED, ACADEMY_CONTENT_UPDATED, ACADEMY_FAQS, ACADEMY_LEARNING_SUMMARY, ACADEMY_LEGAL_NAME, ACADEMY_NAME, ACADEMY_SITE_URL } from './academyContent';
import { ACADEMY_PHONE_URL, ACADEMY_PLACE_URL, ACADEMY_KAKAO_MAP_URL, ACADEMY_GOOGLE_MAP_URL } from './academyLinks';
import type { ProgramGuide } from './programContent';

export function academyStructuredData() {
  const organizationId = `${ACADEMY_SITE_URL}#taejeon2`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': organizationId,
        name: ACADEMY_NAME,
        legalName: ACADEMY_LEGAL_NAME,
        alternateName: '윌그로우 태전2',
        image: `${ACADEMY_SITE_URL}logo.png`,
        url: ACADEMY_SITE_URL,
        logo: `${ACADEMY_SITE_URL}logo.png`,
        description: ACADEMY_LEARNING_SUMMARY,
        telephone: ACADEMY_PHONE_URL.replace('tel:', ''),
        address: {
          '@type': 'PostalAddress',
          streetAddress: '태성로 130-1, 3층 304호',
          addressLocality: '광주시',
          addressRegion: '경기도',
          addressCountry: 'KR',
        },
        // 경기도 광주시 — not 광주광역시. Coordinates match the Naver Place pin.
        geo: { '@type': 'GeoCoordinates', latitude: 37.3777707, longitude: 127.2278283 },
        hasMap: ACADEMY_PLACE_URL,
        areaServed: [
          { '@type': 'Place', name: '경기도 광주시 태전동' },
          { '@type': 'Place', name: '경기도 광주시 고산동' },
          { '@type': 'City', name: '경기도 광주시' },
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '13:00',
            closes: '21:30',
          },
        ],
        identifier: { '@type': 'PropertyValue', propertyID: '학원 등록번호 (경기도광주하남교육지원청)', value: '제1998-2호' },
        sameAs: [
          ACADEMY_PLACE_URL,
          ACADEMY_KAKAO_MAP_URL,
          ACADEMY_GOOGLE_MAP_URL,
          'https://blog.naver.com/willgrowtj',
          'https://www.instagram.com/willgrow.official.tj',
          'https://pf.kakao.com/_xmdkSn',
          'https://clip.naver.com/@willgrow_taejeon',
          'https://willgrow-taejeon2.tistory.com',
          'https://www.youtube.com/@willgrow_taejeon',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${ACADEMY_SITE_URL}#website`,
        url: ACADEMY_SITE_URL,
        name: ACADEMY_NAME,
        alternateName: ['윌그로우 태전2', 'willgrow.pages.dev'],
        inLanguage: 'ko-KR',
        publisher: { '@id': organizationId },
      },
      {
        '@type': 'WebPage',
        '@id': `${ACADEMY_SITE_URL}#webpage`,
        url: ACADEMY_SITE_URL,
        name: `${ACADEMY_NAME} | 경기 광주 태전동 영어학원`,
        inLanguage: 'ko-KR',
        dateModified: HOME_UPDATED,
        about: { '@id': organizationId },
        publisher: { '@id': organizationId },
        isPartOf: { '@id': `${ACADEMY_SITE_URL}#website` },
        hasPart: { '@id': `${ACADEMY_SITE_URL}#academy-faq` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${ACADEMY_SITE_URL}#academy-faq`,
        isPartOf: { '@id': `${ACADEMY_SITE_URL}#webpage` },
        about: { '@id': organizationId },
        inLanguage: 'ko-KR',
        mainEntity: ACADEMY_FAQS.map(({ id, question, answer }) => ({
          '@type': 'Question',
          '@id': `${ACADEMY_SITE_URL}#${id}`,
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}

export function programStructuredData(guide: ProgramGuide, pagePath?: string) {
  const url = ACADEMY_SITE_URL + (pagePath ?? ('programs/' + guide.slug)) + '/';
  const organizationId = ACADEMY_SITE_URL + '#taejeon2';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...academyStructuredData()['@graph'].filter(node => node['@type'] === 'EducationalOrganization' || node['@type'] === 'WebSite'),
      { '@type': 'WebPage', '@id': url + '#webpage', url, name: guide.title, description: guide.description, inLanguage: 'ko-KR', dateModified: guide.updated ?? ACADEMY_CONTENT_UPDATED, about: { '@id': organizationId }, publisher: { '@id': organizationId }, isPartOf: { '@id': ACADEMY_SITE_URL + '#website' }, breadcrumb: { '@id': url + '#breadcrumb' }, hasPart: { '@id': url + '#faq' } },
      { '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: ACADEMY_NAME, item: ACADEMY_SITE_URL }, { '@type': 'ListItem', position: 2, name: guide.label, item: url }] },
      { '@type': 'FAQPage', '@id': url + '#faq', isPartOf: { '@id': url + '#webpage' }, inLanguage: 'ko-KR', mainEntity: guide.faqs.map(({question,answer})=>({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
    ],
  };
}
