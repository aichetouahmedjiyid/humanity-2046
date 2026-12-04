module parcours;

import catalogue;
import std.algorithm : canFind;
import std.json;
import std.exception : enforce;

struct Tour {
    string name;
    int[] steps;
}

immutable Tour[] tours = [
    Tour("Science", [4, 5, 0, 1]),
    Tour("Planète|Planet", [6, 7, 10, 11]),
    Tour("Afrique|Africa", [2, 9, 14, 16, 17]),
    Tour("Transmission|Learning", [12, 8, 13, 15])
];

string itinerary() {
    JSONValue[] result;
    foreach (tour; tours) {
        enforce(translated!true(tour.name) && tour.steps.length, "Parcours incomplet");
        foreach (i, id; tour.steps) {
            enforce(id >= 0 && id < galleries.length * 2, "Pièce NOVA inconnue");
            enforce(!tour.steps[0..i].canFind(id), "Étape NOVA répétée");
        }
        result ~= JSONValue(["name": JSONValue(tour.name), "steps": JSONValue(tour.steps)]);
    }
    return JSONValue(result).toString;
}

unittest {
    auto list = parseJSON(itinerary()).array;
    assert(list.length == 4);
    assert(list[2]["steps"].array[1].integer == 9);
}
