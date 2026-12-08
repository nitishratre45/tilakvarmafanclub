/**
 * Site-wide favicon middleware.
 * One root-relative local icon is used on every route, regardless of folder depth.
 */
export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  const iconPath = "/tilak%20varma%20photos%20fv/tilak%20varma%20favicon.png?v=20261208-unified1";
  let hasIcon = false;
  let hasAppleIcon = false;

  const rewriter = new HTMLRewriter()
    .on('link[rel~="icon"]', {
      element(element) {
        if (hasIcon) {
          element.remove();
          return;
        }
        hasIcon = true;
        element.setAttribute("rel", "icon");
        element.setAttribute("type", "image/png");
        element.setAttribute("sizes", "any");
        element.setAttribute("href", iconPath);
      },
    })
    .on('link[rel="apple-touch-icon"]', {
      element(element) {
        if (hasAppleIcon) {
          element.remove();
          return;
        }
        hasAppleIcon = true;
        element.setAttribute("href", iconPath);
      },
    })
    .on("head", {
      element(element) {
        if (!hasIcon) {
          element.append(`<link rel="icon" type="image/png" href="${iconPath}">`, { html: true });
        }
        if (!hasAppleIcon) {
          element.append(`<link rel="apple-touch-icon" href="${iconPath}">`, { html: true });
        }
        element.append('<meta name="theme-color" content="#0b5fc4">', { html: true });
      },
    });

  return rewriter.transform(response);
}
