// Used by the redirect pages (archive.html, podcast.html, submit-a-topic.html):
// sends the visitor to the address in this script tag's data-to attribute.
location.replace(document.currentScript.getAttribute('data-to') + location.search);
