const HOST = "seijitsuqr.seventh-well.com";

/** Serves the static site; the old workers.dev address goes to the same page on the current domain. */
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.endsWith(".workers.dev")) {
      url.protocol = "https:";
      url.hostname = HOST;
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
