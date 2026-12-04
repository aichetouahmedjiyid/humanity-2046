module selection;

import catalogue;
import std.algorithm : filter, sort, canFind;
import std.array : array;
import std.conv : to;
import std.exception : enforce;
import std.string : strip;
import std.uni : toLower;

private int number(string raw, int low, int high) {
    import std.ascii : isDigit;
    foreach (char c; raw) enforce(c.isDigit);
    auto value = raw.to!int;
    enforce(value >= low && value <= high);
    return value;
}

// L'API accepte les indices du globe et les noms en français ou en anglais.
private int region(string raw) {
    switch (raw.toLower) {
        case "europe": return Continent.europe;
        case "south america": case "amérique du sud": return Continent.southAmerica;
        case "africa": case "afrique": return Continent.africa;
        case "north america": case "amérique du nord": return Continent.northAmerica;
        case "oceania": case "océanie": return Continent.oceania;
        case "asia": case "asie": return Continent.asia;
        default: return number(raw, Continent.min, Continent.max);
    }
}

struct Selection {
    int room = -1, year = -1, continent = -1, period = -1;
    string term;
    bool chronological;

    bool matches(const Entry row) const {
        auto e = row.piece;
        if (room >= 0 && row.room != room) return false;
        if (year >= 0 && e.year != year) return false;
        if (continent >= 0 && e.continent != continent) return false;
        if (period >= 0 && e.kind != period) return false;
        if (!term.length) return true;
        foreach (field; [row.category, e.title, e.city, e.text, e.metric, e.year.to!string])
            if (field.toLower.canFind(term)) return true;
        return false;
    }

    Entry[] apply() const {
        auto rows = entries().filter!(e => matches(e)).array;
        if (chronological)
            rows.sort!((a,b) => a.piece.year == b.piece.year
                ? a.id < b.id : a.piece.year < b.piece.year);
        return rows;
    }
}

Selection criteria(string[string] query, bool search) {
    Selection result;
    foreach (key, value; query) {
        switch (key) {
            case "room": result.room = number(value, 0, galleries.length.to!int - 1); break;
            case "year": result.year = number(value, 2006, 2046); break;
            case "period": result.period = number(value, 0, 1); break;
            case "continent": result.continent = region(value); break;
            case "sort": enforce(value == "year"); result.chronological = true; break;
            case "q":
                enforce(value.length <= 512);
                result.term = value.strip.toLower;
                break;
            default: throw new Exception("Filtre inconnu");
        }
    }
    enforce(!search || result.term.length, "Recherche vide");
    return result;
}

unittest {
    auto found = criteria(["continent":"Afrique","room":"4","year":"2032"], false).apply();
    assert(found.length == 1 && found[0].id == 9);
    assert(criteria(["q":"SOLAIRE"], true).apply().length == 2);
    assert(criteria(["year":"2009"], false).apply().encodeEntries == "[]");
    assert(criteria(["sort":"year"], false).apply()[0].id == 12);
}
