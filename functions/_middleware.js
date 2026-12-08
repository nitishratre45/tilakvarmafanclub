/**
 * Site-wide favicon middleware.
 * Every page uses the same root-relative local image, independent of route depth.
 */
export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  const iconPath = "/tilak%20varma%20photos%20fv/tilak%20varma%20favicon.png?v=20261208-unified1";
  const rewriter = new HTMLRewriter()
    .on('link[rel~="icon"]', {
      element(element) {
        element.remove();
      },
    })
    .on('link[rel="apple-touch-icon"]', {
      element(element) {
        element.remove();
      },
    })
    .on("head", {
      element(element) {
        element.append(
          `<link rel="icon" type="image/png" sizes="any" href="${iconPath}"><link rel="apple-touch-icon" href="${iconPath}"><meta name="theme-color" content="#0b5fc4">`,
          { html: true },
        );
      },
    });

  return rewriter.transform(response);
}
