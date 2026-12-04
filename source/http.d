module http;

import std.string : indexOf, split, replace;
import std.conv : to;
import std.exception : enforce;

enum headerLimit = 8192;
struct Request {
    string method, path;
    string[string] query;
}

private string decode(string s) {
    import std.uri : decodeComponent;
    import std.utf : validate;
    auto value = decodeComponent(s.replace("+", " "));
    validate(value);
    foreach (char c; value)
        enforce(c >= 32 && c != 127);
    return value;
}

Request parse(string line) {
    import std.ascii : isAlpha;
    auto fields = line.split(" ");
    enforce(fields.length == 3 && fields[0].length && fields[1].length);
    enforce(fields[2] == "HTTP/1.0" || fields[2] == "HTTP/1.1");
    foreach (char c; fields[0]) enforce(isAlpha(c));
    auto target = fields[1];
    enforce(target[0] == '/' && target.indexOf('#') < 0);
    auto pos = target.indexOf('?');
    Request req;
    req.method = fields[0];
    req.path = pos < 0 ? target : target[0..pos];
    decode(req.path); // contrôle de l'encodage sans modifier la clé du fichier
    if (pos >= 0 && pos + 1 < target.length) {
        foreach (pair; target[pos+1..$].split("&")) {
            auto eq = pair.indexOf('=');
            enforce(eq > 0);
            auto name = decode(pair[0..eq]);
            enforce(name !in req.query);
            req.query[name] = decode(pair[eq+1..$]);
        }
    }
    return req;
}

struct Response {
    string status, body, mime = "text/plain";
    bool head;

    string encode() const {
        // Next exporte des scripts d'amorçage et des styles intégrés.
        enum policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; "
                    ~ "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
                    ~ "object-src 'none'; frame-ancestors 'none'; base-uri 'self'";
        return "HTTP/1.1 " ~ status ~ "\r\nConnection: close\r\n"
            ~ (status == "405 Method Not Allowed" ? "Allow: GET, HEAD\r\n" : "")
            ~ "Cache-Control: no-cache\r\nContent-Security-Policy: " ~ policy
            ~ "\r\nX-Content-Type-Options: nosniff\r\nContent-Type: " ~ mime
            ~ "; charset=utf-8\r\nContent-Length: " ~ to!string(body.length)
            ~ "\r\n\r\n" ~ (head ? "" : body);
    }
}

Response invalid() {
    return Response("400 Bad Request", "Requête ou paramètres invalides");
}

Response incomplete(size_t used) {
    return used >= headerLimit
        ? Response("431 Request Header Fields Too Large", "En-têtes trop longs")
        : Response("408 Request Timeout", "Délai dépassé");
}

unittest {
    import std.exception : assertThrown;
    assert(parse("GET /?q=%C3%A9+test HTTP/1.1").query["q"] == "é test");
    assertThrown(parse("GET /?q=%gg HTTP/1.1"));
    assertThrown(parse("GET /?q=x&q=y HTTP/1.1"));
    assert(incomplete(headerLimit).status[0..3] == "431");
}

// Les noms d'en-tête sont des jetons ASCII. Host est obligatoire en HTTP/1.1.
bool validHeaders(string[] lines, bool requireHost) {
    import std.ascii : isAlphaNum;
    import std.algorithm : canFind;
    import std.string : icmp, strip;

    bool hasHost;
    foreach (line; lines) {
        auto colon = line.indexOf(':');
        if (colon <= 0) return false;
        auto name = line[0..colon];
        foreach (char c; name)
            if (!isAlphaNum(c) && !"!#$%&'*+-.^_`|~".canFind(c))
                return false;

        auto value = line[colon+1..$];
        foreach (char c; value)
            if ((c < 32 && c != '\t') || c == 127) return false;

        if (name.icmp("host") == 0) {
            if (hasHost || !value.strip.length) return false;
            hasHost = true;
        }
    }
    return hasHost || !requireHost;
}

unittest {
    auto response = Response("200 OK", "été", "text/plain", true).encode();
    import std.algorithm : canFind;
    assert(response.canFind("Content-Length: 5"));
    assert(!response.canFind("été"));
    assert(response.canFind("Content-Security-Policy:"));
    assert(validHeaders(["HOST: localhost:8082"], true));
    assert(!validHeaders(["Host: a", "host: b"], true));
    assert(!validHeaders(["Host: "], true));
    assert(!validHeaders(["Bad name: value"], false));
}
