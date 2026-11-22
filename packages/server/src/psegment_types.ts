// Comes from `inventory_sql` in search.ts: `segments.*` + `doculect_segments.marginal` 
// and (if IS_IPHON) `doculect_segments.loan`

export type RawSegment = {
    id: number;
    phoneme: string;
    glyph_id: string | null;
    segment_class: string | null;

    // Feature columns. Typed as `string | null` rather than '+' | '-', since diphthongs store
    // comma-joined values (e.g. "+,-") and some (e.g. place's `round`) use escape values like 'mu'.
    tone: string | null;
    stress: string | null;
    syllabic: string | null;
    short: string | null;
    long: string | null;
    consonantal: string | null;
    sonorant: string | null;
    continuant: string | null;
    delayed_release: string | null;
    approximant: string | null;
    tap: string | null;
    trill: string | null;
    nasal: string | null;
    lateralis: string | null;
    labial: string | null;
    round: string | null;
    labiodental: string | null;
    coronal: string | null;
    anterior: string | null;
    distributed: string | null;
    strident: string | null;
    dorsal: string | null;
    high: string | null;
    low: string | null;
    front: string | null;
    back: string | null;
    tense: string | null;
    retracted_tongue_root: string | null;
    advanced_tongue_root: string | null;
    periodic_glottal_source: string | null;
    epilaryngeal_source: string | null;
    spread_glottis: string | null;
    constricted_glottis: string | null;
    fortis: string | null;
    ejective: string | null;
    implosive: string | null;
    click: string | null;

    marginal: boolean | null;
    loan?: boolean | null;
}
