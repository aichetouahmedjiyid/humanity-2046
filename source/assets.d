module assets;

import http : Response;
import catalogue;
import parcours;
import std.exception : enforce;
import std.file : dirEntries, SpanMode, read, exists, isDir, write;
import std.path : extension;

alias Files = immutable(Response[string]);

void exportMuseum() {
    write("public/catalogue.json", entries().encodeEntries);
    write("public/parcours.json", itinerary());
}

// L'instantané est partagé en lecture seule. Aucun chemin HTTP n'ouvre un fichier.
Files loadAssets(string root = "out") {
    enforce(exists(root) && isDir(root),
            "Dossier out/ absent. Lancez npm run build depuis le dossier humanity.");
    Response[string] files;
    auto types = [".js":"application/javascript", ".css":"text/css", ".webp":"image/webp",
        ".html":"text/html", ".json":"application/json", ".txt":"text/plain", ".svg":"image/svg+xml"];
    foreach (e; dirEntries(root, SpanMode.depth, false)) {
        if (!e.isSymlink && e.isFile) {
            if (auto mime = extension(e.name) in types)
                files[e.name[root.length..$]] = Response("200 OK", cast(string)read(e.name), *mime);
        }
    }
    foreach (name; ["/index.html", "/catalogue.json", "/parcours.json"])
        enforce(name in files, "Fichier manquant dans out : " ~ name ~ ". Relancez npm run build.");
    enforce(files["/catalogue.json"].body == entries().encodeEntries
         && files["/parcours.json"].body == itinerary(),
         "Catalogue ou parcours périmé. Relancez dub build et npm run build.");
    return cast(Files)files;
}

unittest {
    import std.file : tempDir, mkdir, rmdirRecurse;
    import std.path : buildPath;
    import std.uuid : randomUUID;
    import std.exception : assertThrown;

    auto root = buildPath(tempDir(), randomUUID().toString());
    assertThrown(loadAssets(root));
    mkdir(root);
    scope(exit) rmdirRecurse(root);
    assertThrown(loadAssets(root));
    write(buildPath(root, "index.html"), "Musée");
    write(buildPath(root, "catalogue.json"), entries().encodeEntries);
    write(buildPath(root, "parcours.json"), "[]");
    assertThrown(loadAssets(root));
    write(buildPath(root, "parcours.json"), itinerary());
    auto files = loadAssets(root);
    assert(files["/index.html"].body == "Musée");
}
