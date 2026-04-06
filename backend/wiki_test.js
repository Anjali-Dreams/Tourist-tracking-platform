async function testWikiSearch(query) {
    try {
        console.log(`Searching wiki text for: ${query} landmarks`);
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query + ' tourism landmarks')}&gsrlimit=4&prop=extracts&exsentences=3&explaintext=1&format=json&origin=*`);
        const data = await res.json();
        
        const pagesObj = data.query?.pages || {};
        const pages = Object.values(pagesObj);
        
        const places = pages.map((page, i) => {
            let rawExtract = page.extract || "Beautiful destination.";
            rawExtract = rawExtract.replace(/\n/g, ' ').trim();
            return {
                id: page.pageid,
                title: page.title,
                description: rawExtract
            }
        });
        console.log(places);
    } catch(e) {
        console.error(e);
    }
}
testWikiSearch("nepal");
