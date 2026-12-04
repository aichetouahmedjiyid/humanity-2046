module router;

import http;
import assets : Files;
import catalogue;
import parcours;
import selection;

private Response handle(Request req, Files files) {
    if (req.method != "GET" && req.method != "HEAD")
        return Response("405 Method Not Allowed", "Méthode non autorisée");

    switch (req.path) {
        case "/api/salles":
        case "/api/recherche":
            Selection options;
            try {
                options = criteria(req.query, req.path == "/api/recherche");
            } catch (Exception) {
                return invalid();
            }
            return Response("200 OK", options.apply().encodeEntries, "application/json");
        case "/api/parcours":
            return Response("200 OK", itinerary(), "application/json");
        default:
            auto key = req.path == "/" ? "/index.html" : req.path;
            if (auto file = key in files) return *file;
            return Response("404 Not Found", "Page introuvable");
    }
}

Response route(string line, Files files) {
    Request req;
    try {
        req = parse(line);
    } catch (Exception) {
        return invalid();
    }
    auto result = handle(req, files);
    result.head = req.method == "HEAD";
    return result;
}

unittest {
    import std.json : parseJSON;
    foreach (bad; ["", "GET / HTTP/2", "GET /api/salles?room=9 HTTP/1.1",
                   "GET /api/recherche?q= HTTP/1.1", "GET /api/salles?year=abc HTTP/1.1"])
        assert(route(bad, null).status[0..3] == "400");
    assert(route("POST / HTTP/1.1", null).status[0..3] == "405");
    assert(route("GET /absent HTTP/1.1", null).status[0..3] == "404");
    assert(route("HEAD /api/parcours HTTP/1.1", null).head);
    auto room = route("GET /api/salles?room=2 HTTP/1.1", null);
    assert(parseJSON(room.body).array[0]["id"].integer == 4);
}

// Le bloc reçu ne contient pas le délimiteur final CRLF CRLF.
Response dispatch(string block, Files files) {
    import std.string : split, endsWith;
    if (block.length > headerLimit - 4) return incomplete(headerLimit);
    auto lines = block.split("\r\n");
    if (!lines.length || !validHeaders(lines[1..$], lines[0].endsWith(" HTTP/1.1")))
        return invalid();
    return route(lines[0], files);
}

unittest {
    import std.array : replicate;
    enum get = "GET /api/parcours HTTP/1.1";
    assert(dispatch(get, null).status[0..3] == "400");
    assert(dispatch(get ~ "\r\nHost: localhost", null).status[0..3] == "200");
    assert(dispatch(get ~ "\r\nX: " ~ "a".replicate(headerLimit), null).status[0..3] == "431");
}
