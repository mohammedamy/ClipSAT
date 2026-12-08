'use strict';

module.exports = {
  eleventyComputed: {
    trackId: (data) => (data.st ? data.st.slug : ''),
    pageLocale: (data) => (data.st ? data.st.pageLocale : 'en'),
    isRtl: (data) => Boolean(data.st && data.st.isRtl),
    isSyllabusHub: () => true,
    canonicalPath: (data) => (data.st ? data.st.canonicalPath : '/'),
    enAltPath: (data) => (data.st ? data.st.enAltPath : '/'),
    arAltPath: (data) => (data.st ? (data.st.arAltPath || ('/ar/' + data.st.slug + '/')) : '/ar/'),
    title: (data) => (data.st ? data.st.title : 'ClipSAT'),
    description: (data) => (data.st ? data.st.description : ''),
    courseTitle: (data) => (data.st ? data.st.courseTitle : ''),
    flashcardCount: () => 40,
  },
};
