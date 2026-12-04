module catalogue;

import std.exception : enforce;
import std.json;
import std.string : split, startsWith, strip;

enum Continent { europe, southAmerica, africa, northAmerica, oceania, asia }
enum Kind { history, vision }

// Les noms propres et chiffres peuvent être communs aux deux langues.
// Dès qu'un séparateur apparaît, les deux traductions sont obligatoires.
bool translated(bool common = false)(string value) pure {
    auto parts = value.split("|");
    if (parts.length != 2 && !(common && parts.length == 1))
        return false;
    foreach (part; parts)
        if (part.strip.length == 0) return false;
    return true;
}

struct Exhibit {
    int year;
    string city;
    double lat, lon;
    Continent continent;
    string title, text, metric, source = "";

    Kind kind() const pure
    out (result; (result == Kind.vision) == (year > 2026))
    {
        return year > 2026 ? Kind.vision : Kind.history;
    }

    void validate() const {
        enforce(year >= 2006 && year <= 2046, "Année hors période");
        enforce(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180,
                "Coordonnées invalides");
        enforce(continent >= Continent.min && continent <= Continent.max,
                "Continent inconnu");
        enforce(kind == Kind.vision ? !source.length :
                source.startsWith("https://") && source.length > 8, "Référence invalide");
        enforce(translated(title) && translated(text), "Traduction manquante");
        enforce(translated!true(city) && translated!true(metric), "Lieu ou chiffre invalide");
    }
}

struct Gallery {
    string name;
    Exhibit past, vision;

    Exhibit at(Kind type) const pure
    in (type == Kind.history || type == Kind.vision)
    out (result; result.kind == type)
    {
        return type == Kind.history ? past : vision;
    }

    invariant {
        assert(!name.length || (past.year <= 2026 && vision.year > 2026));
    }
}

immutable Gallery[] galleries = [
    Gallery("Intelligence artificielle|Artificial intelligence",
        Exhibit(2022, "Hinxton", 52, 0, Continent.europe,
            "Le pli du vivant|The fold of life",
            "La forme d’une protéine aide à comprendre sa fonction. DeepMind et EMBL-EBI ouvrent "
              ~ "une bibliothèque de formes calculées par AlphaFold. Les chercheurs gagnent des "
              ~ "pistes à explorer, dont la fiabilité varie selon la région du modèle.|A protein’s "
              ~ "shape offers clues to its function. DeepMind and EMBL-EBI open a library of shapes "
              ~ "predicted by AlphaFold. Researchers gain leads to investigate, with confidence "
              ~ "varying across each model.",
            "200 millions de prédictions|200 million predictions",
            "https://www.ebi.ac.uk/about/news/technology-and-innovation/alphafold-200-million/"),
        Exhibit(2031, "São Paulo", -24, -47, Continent.southAmerica,
            "La bibliothèque des doutes|Library of doubts",
            "Un collectif brésilien publie les erreurs de ses modèles avec leurs résultats. Des "
              ~ "étudiants cartographient les zones d’incertitude pour aider les laboratoires à "
              ~ "décider où concentrer leurs efforts.|A Brazilian collective publishes its models’ "
              ~ "mistakes alongside their results. Students map areas of uncertainty to help labs "
              ~ "decide where to focus.",
            "2031")),
    Gallery("Médecine & santé|Medicine & health",
        Exhibit(2024, "Yaoundé", 4, 12, Continent.africa,
            "Un nouveau rendez-vous|A new appointment",
            "Le Cameroun intègre un vaccin contre le paludisme à la vaccination de routine des "
              ~ "enfants. Les équipes locales disposent d’une protection supplémentaire qui complète "
              ~ "les moustiquaires et les soins.|Cameroon introduces malaria vaccination into routine"
              ~ " childhood immunisation. Local teams gain another layer of protection alongside bed "
              ~ "nets and treatment.",
            "Janvier 2024|January 2024",
            "https://www.unicef.org/cameroon/media/2691/file/ANNUAL%20REPORT%202024%20_UNICEF%20Cameroon.pdf.pdf"),
        Exhibit(2034, "Manaus", -3, -60, Continent.southAmerica,
            "La clinique du fleuve|River clinic",
            "Quand les eaux baissent, les grands bateaux restent au port. Des soignantes "
              ~ "amazoniennes conçoivent une clinique en modules qui voyage en pirogue jusqu’aux "
              ~ "villages isolés.|When water levels drop, large boats stay in port. Amazonian nurses "
              ~ "design a modular clinic that travels by canoe to isolated villages.",
            "2034")),
    Gallery("Exploration spatiale|Space exploration",
        Exhibit(2022, "Greenbelt", 39, -77, Continent.northAmerica,
            "Première lumière|First light",
            "En juillet, la NASA, l’ESA et l’agence spatiale canadienne dévoilent les premières "
              ~ "images en couleur de Webb. Son miroir recueille la lumière infrarouge et révèle des "
              ~ "étoiles en formation derrière les nuages de poussière.|In July, NASA, ESA and the "
              ~ "Canadian Space Agency unveil Webb’s first full-colour images. Its mirror gathers "
              ~ "infrared light, revealing stars forming behind clouds of dust.",
            "5 cibles inaugurales|5 inaugural targets",
            "https://science.nasa.gov/mission/webb/webbs-first-images/"),
        Exhibit(2046, "Atacama", -23, -69, Continent.southAmerica,
            "La nuit en partage|A shared night",
            "Une classe obtient neuf minutes sur un réseau de télescopes. Le ciel se couvre. Une "
              ~ "école à l’autre bout du globe prend le relais. Deux écritures suivent la même étoile"
              ~ " dans le carnet exposé ici.|A class wins nine minutes on a telescope network. Clouds"
              ~ " roll in. A school across the globe takes over. Two sets of handwriting track the "
              ~ "same star in the notebook on display.",
            "2046")),
    Gallery("Climat & environnement|Climate & environment",
        Exhibit(2015, "Paris", 49, 2, Continent.europe,
            "Une limite commune|A common limit",
            "À Paris, les États adoptent un accord pour maintenir le réchauffement bien en "
              ~ "dessous de 2 °C par rapport à l’ère préindustrielle. Ils s’engagent à poursuivre "
              ~ "leurs efforts vers une limite plus basse et à réviser leurs plans nationaux.|In "
              ~ "Paris, nations adopt an agreement to keep warming well below 2°C above "
              ~ "pre-industrial levels. They commit to pursuing a lower limit and revisiting national"
              ~ " plans.",
            "1,5 °C visé|1.5°C ambition",
            "https://unfccc.int/process-and-meetings/the-paris-agreement"),
        Exhibit(2037, "Suva", -18, 178, Continent.oceania,
            "Les jardins de marée|Tidal gardens",
            "Aux Fidji, les riverains redonnent de la place aux mangroves. Des passerelles "
              ~ "suivent la marée. Les racines amortissent les vagues et abritent les jeunes "
              ~ "poissons.|In Fiji, residents make room for mangroves again. Walkways rise with the "
              ~ "tides. Roots soften waves and shelter young fish.",
            "2037")),
    Gallery("Éducation & savoir|Education & knowledge",
        Exhibit(2008, "Cambridge", 42, -71, Continent.northAmerica,
            "La touche Tab|The Tab key",
            "Le W3C publie les règles WCAG 2.0. Pouvoir agir au clavier et voir où se trouve le "
              ~ "focus en fait partie. Pour un élève qui ne manie pas de souris, ce contour ouvre la "
              ~ "porte du cours en ligne.|W3C publishes WCAG 2.0. Keyboard operation and visible "
              ~ "focus are among its criteria. For a student who cannot use a mouse, that outline "
              ~ "opens the door to an online class.",
            "4 principes|4 principles",
            "https://www.w3.org/TR/WCAG20/"),
        Exhibit(2032, "Nouakchott", 18, -16, Continent.africa,
            "Le plan qui bouge|The moving map",
            "Des étudiantes aveugles et des artisans créent un plan de campus à picots mobiles. "
              ~ "Quand une salle change, le chemin se redessine sous la main.|Blind students and "
              ~ "artisans build a campus map with moving pins. When a classroom changes, the route "
              ~ "redraws itself under the hand.",
            "2032")),
    Gallery("Énergie durable|Clean energy",
        Exhibit(2024, "Abu Dhabi", 24, 54, Continent.asia,
            "L’année des renouvelables|A year of renewables",
            "Depuis son siège à Abou Dhabi, l’IRENA recense une hausse record de la capacité "
              ~ "électrique renouvelable mondiale en 2024. Le solaire domine cette progression, "
              ~ "encore très inégale entre régions.|From its headquarters in Abu Dhabi, IRENA records"
              ~ " a record increase in worldwide renewable power capacity in 2024. Solar leads this "
              ~ "expansion, still uneven across regions.",
            "+585 GW",
            "https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2025/Mar/IRENA_DAT_RE_Capacity_Statistics_2025.pdf"),
        Exhibit(2039, "Jaipur", 27, 76, Continent.asia,
            "La réserve de midi|The noon reserve",
            "Une coopérative utilise le surplus solaire de midi pour fabriquer de la glace. La "
              ~ "nuit, elle rafraîchit les marchés et préserve les récoltes sans solliciter le "
              ~ "réseau.|A cooperative uses surplus midday solar power to make ice. At night it cools"
              ~ " markets and preserves crops without drawing on the grid.",
            "2039")),
    Gallery("Paix & solidarité|Peace & solidarity",
        Exhibit(2006, "New York", 41, -74, Continent.northAmerica,
            "Une place à l’école|A place in school",
            "L’Assemblée générale des Nations unies adopte la Convention relative aux droits des "
              ~ "personnes handicapées. Son article sur l’éducation engage les États parties à "
              ~ "organiser un enseignement inclusif.|The UN General Assembly adopts the Convention on"
              ~ " the Rights of Persons with Disabilities. Its education article commits states "
              ~ "parties to inclusive education.",
            "Article 24",
            "https://treaties.un.org/doc/Publication/UNTS/Volume%202515/v2515.pdf"),
        Exhibit(2042, "Genève|Geneva", 46, 6, Continent.europe,
            "Le diplôme voyageur|The travelling diploma",
            "Des universités reconnaissent ensemble les parcours interrompus par l’exil. Un "
              ~ "entretien et un dossier portable permettent aux étudiants de reprendre là où ils se "
              ~ "sont arrêtés.|Universities jointly recognise studies interrupted by displacement. An"
              ~ " interview and a portable record help students resume where they left off.",
            "2042")),
    Gallery("Culture & création|Culture & creativity",
        Exhibit(2024, "Kumasi", 7, -2, Continent.africa,
            "Une mémoire tissée|Woven memory",
            "Au Ghana, les artisans assemblent des bandes tissées dont les motifs portent des "
              ~ "noms et des histoires. L’UNESCO inscrit le savoir-faire du kente au patrimoine "
              ~ "culturel immatériel, donnant une visibilité mondiale à sa transmission.|In Ghana, "
              ~ "artisans join woven strips whose patterns carry names and stories. UNESCO inscribes "
              ~ "kente craftsmanship as intangible cultural heritage, bringing global attention to "
              ~ "its transmission.",
            "UNESCO · 02130",
            "https://ich.unesco.org/en/RL/craftsmanship-of-traditional-woven-textile-kente-02130"),
        Exhibit(2035, "Accra", 6, 0, Continent.africa,
            "Le métier sonore|The singing loom",
            "Des apprentis enregistrent le récit de chaque motif. Dans leur atelier, toucher un "
              ~ "échantillon déclenche la voix de la personne qui l’a tissé, avec son "
              ~ "accord.|Apprentices record the story behind each pattern. In their workshop, "
              ~ "touching a sample plays the weaver’s voice, with permission.",
            "2035")),
    Gallery("Innovations africaines|African innovations",
        Exhibit(2007, "Nairobi", -1, 37, Continent.africa,
            "L’argent en poche|Money in your pocket",
            "Au Kenya, Safaricom et Vodafone lancent M-PESA. Un réseau d’agents transforme des "
              ~ "espèces en solde mobile. Des familles peuvent transférer de l’argent à distance avec"
              ~ " un téléphone simple.|In Kenya, Safaricom and Vodafone launch M-PESA. Agents "
              ~ "exchange cash for mobile balances. Families can send money over long distances with "
              ~ "a basic phone.",
            "2007 · Kenya",
            "https://www.vodafone.com/news/newsroom/digital-society/m-pesa-created"),
        Exhibit(2040, "Dakar", 15, -17, Continent.africa,
            "Le marché sans frontière|Market without borders",
            "Des commerçantes relient leurs coopératives de paiement. Sur un téléphone simple, "
              ~ "chacune entend le prix, les frais et le taux de change dans sa langue avant de "
              ~ "confirmer.|Traders link their payment cooperatives. On a basic phone, each hears the"
              ~ " price, fees and exchange rate in her own language before confirming.",
            "2040"))
];

// Identifiants stables pour conserver les passeports enregistrés.
struct Entry {
    size_t id;
    size_t room;
    string category;
    Exhibit piece;
}

Entry[] entries() {
    Entry[] list;
    foreach (i, g; galleries) {
        enforce(g.past.year <= 2026 && g.vision.year > 2026, "Salle incohérente");
        foreach (type; [Kind.history, Kind.vision])
            list ~= Entry(i * 2 + type, i, g.name, g.at(type));
    }
    return list;
}

JSONValue serialize(const Entry row) {
    auto e = row.piece;
    e.validate();
    enforce(translated(row.category), "Nom de salle invalide");
    return JSONValue([
        "id": JSONValue(row.id), "room": JSONValue(row.room),
        "category": JSONValue(row.category), "year": JSONValue(e.year),
        "city": JSONValue(e.city), "continent": JSONValue(cast(int)e.continent),
        "lat": JSONValue(e.lat), "lon": JSONValue(e.lon),
        "title": JSONValue(e.title), "text": JSONValue(e.text),
        "metric": JSONValue(e.metric), "source": JSONValue(e.source),
        "future": JSONValue(e.kind == Kind.vision)
    ]);
}

string encodeEntries(Entry[] rows) {
    import std.algorithm : map;
    import std.array : array;
    return JSONValue(rows.map!serialize.array).toString;
}

unittest {
    import std.exception : assertThrown;
    auto rows = entries();
    auto list = parseJSON(rows.encodeEntries).array;
    assert(list.length == galleries.length * 2);
    assert(list[13]["city"].str == "Genève|Geneva");
    assert(list[1]["source"].str == "");
    foreach (bad; ["", " |English", "Français|", "a|b|c"]) {
        auto row = rows[0];
        row.piece.metric = bad;
        assertThrown(serialize(row));
        row = rows[0];
        row.piece.city = bad;
        assertThrown(serialize(row));
    }
    rows[0].piece.source = "";
    assertThrown(rows.encodeEntries);
}
