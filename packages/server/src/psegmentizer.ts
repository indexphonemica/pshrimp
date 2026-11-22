import { get } from 'node:http';
import { segment_info } from './psegment_info';

interface RawSegment {
    marginal?: boolean;
    loan?: boolean;
    [key: string]: any;
}

export function psegmentize(segments: RawSegment[]) {
    var mapped = segments.map(function (x) {
        let info = segment_info(x);
        // @ts-ignore TODO segment info type
        info.marginal = x.hasOwnProperty('marginal') ? x.marginal : null;
        // @ts-ignore TODO segment info type
        info.loan     = x.hasOwnProperty('loan')     ? x.loan     : null;
        return info;
    });

    var consonants: any[] = [];
    var clicks: any[] = []; // Yes, these are consonants, but they need a separate table. Like lanthanides and actinides.
    var vowels: any[] = [];
    var tones: any[] = [];
    var syllabic_consonants: any[] = [];
    var diphthongs: any[] = [];
    var unknowns: any[] = [];

    mapped.forEach(x => {
        if (x && x.klass === 'consonant') {
            consonants.push(x)
        } else if (x && x.klass === 'click') {
            clicks.push(x)
        } else if (x && x.klass === 'vowel') {
            vowels.push(x)
        } else if (x && x.klass === 'tone') {
            tones.push(x);
        } else if (x && x.klass === 'syllabic_consonant') {
            syllabic_consonants.push(x);
        } else if (x && x.klass === 'diphthong') {
            diphthongs.push(x);
        } else {
            unknowns.push(x);
        }
    });
    var res = new SegmentInventory({
        'consonants'         : consonants
    ,   'clicks'             : clicks
    ,   'syllabic_consonants': syllabic_consonants
    ,   'vowels'             : vowels
    ,   'diphthongs'         : diphthongs
    ,   'tones'              : tones
    ,   'unknowns'           : unknowns
    })
    return res
}

// --------------------
// -- Results object --
// --------------------

class SegmentInventory {
    consonants: any;
    clicks: any;
    syllabic_consonants: any;
    vowels: any;
    diphthongs: any;
    tones: any;
    unknowns: any;

    constructor (props: Record<string, any[]>) {
        this.consonants          = new PhonemeMatrix(props.consonants, 'consonant');
        this.clicks              = new PhonemeMatrix(props.clicks, 'click');
        this.syllabic_consonants = new PhonemeArray(props.syllabic_consonants);
        this.vowels              = new PhonemeMatrix(props.vowels, 'vowel');
        this.diphthongs          = new PhonemeMatrix(props.diphthongs, 'vowel');
        this.tones               = new PhonemeArray(props.tones);
        this.unknowns            = new PhonemeArray(props.unknowns);
    }

    to_json () {
        return {
            'consonants'         : this.consonants.to_json()
        ,   'clicks'             : this.clicks.to_json()
        ,   'syllabic_consonants': this.syllabic_consonants.to_json()
        ,   'vowels'             : this.vowels.to_json()
        ,   'diphthongs'         : this.diphthongs.to_json()
        ,   'tones'              : this.tones.to_json()
        ,   'unknowns'           : this.unknowns.to_json()
        }
    }

    flatten () {
        var tmp: any[] = [];
        for (let i in this) {
            tmp = tmp.concat((this as any)[i].flatten());
        }
        return tmp;
    }
}

// ------------------------------------
// -- PhonemeMatrix and PhonemeArray --
// ------------------------------------

function get_name(x: any) { return x.name };

function build_seg_obj(x: any) { return {'segment': x.phoneme, 'marginal': x.marginal, 'loan': x.loan} };

// function PhonemeMatrix(this: any, phonemes: any[], phoneme_klass: string) {

class PhonemeMatrix {
    phoneme_klass: string
    x_headers: any[]
    y_headers: any[]
    _size: number
    map: Map<any, any>

    constructor(phonemes: any[], phoneme_klass: string) {
        var ys = new Set();
        var xs = new Set();

        this.phoneme_klass = phoneme_klass; // 'consonant', 'click', or 'vowel'

        for (let p of phonemes) {
            let [y, x] = this.get_y_x(p) ?? [];
            ys.add(y);
            xs.add(x);
        }

        var comparem = (a: any, b: any) => a.order - b.order;
        let xs_sorted = [...xs].sort(comparem).map(get_name);
        let ys_sorted = [...ys].sort(comparem).map(get_name);

        this.map = new Map();
        this.y_headers = [];
        this.x_headers = [];
        this._size = 0;

        for (let y of ys_sorted) this.y_headers.push(y);
        for (let x of xs_sorted) this.x_headers.push(x);

        for (let y of ys_sorted) {
            this.map.set(y, new Map());
            for (let x of xs_sorted) {
                this.map.get(y).set(x, []);
            }
        }

        for (let p of phonemes) {
            let foo = this.get_y_x(p)?.map(get_name) ?? [];
            this.push(foo[0], foo[1], p)
        }

        if (this.phoneme_klass === 'consonant') {
            // Compress the chart to avoid unneeded columns.
            // For now, this will just handle labiodental fricatives and /w/.
            // Eventually it should be generalized, to handle things like palatal /ʃ/ (Cham, MABA, Koalib, Krongo, Kanga (Kanga))
            // and dental plosives + alveolar everything else (Manange).
            // It also can't handle /j/ yet, and should be able to do that.
            // TODO

            // temp function for this big hairy if statement
            // later we'll iterate through everything probably
            let should_merge = (moa: string, poa_from: string, poa_into: string) => {
                return this.count_x(poa_from) > 0 &&
                    this.count_x(poa_into) > 0 &&
                    this.count_x(poa_from) === this.get_size(moa, poa_from) &&
                    this.get_size(moa, poa_into) === 0;
            }

            if (should_merge('fricative', 'labiodental', 'labial')) {
                this.merge_x('labiodental', 'labial');
            }
            if (should_merge('resonant', 'rounded velar', 'velar')) {
                this.merge_x('rounded velar', 'velar');
            }
        }
    }

    get(y: any, x: any) {
        return this.map.get(y).get(x);
    }

    get_size(y: any, x: any) {
        if (!this.map.has(y)) return 0;
        if (!this.map.get(y).has(x)) return 0;
        return this.get(y, x).length;
    }

    push(y: any, x: any, foo: any) {
        this.get(y, x).push(foo);
        this._size += 1;
    }
    count_y(y: any) {
        // Return the number of distinct phonemes in a chart row.
        if (!this.map.has(y)) return 0;
        return [...this.map.get(y).entries()].reduce((acc, cur) => acc + cur[1].length, 0)
    }
    count_x(x: any) {
        // Return the number of distinct phonemes in a chart column.
        if (this.x_headers.indexOf(x) === -1) return 0;
        return [...this.map.entries()].reduce((acc, cur) => acc + cur[1].get(x).length, 0)
    }
    is_not_empty(y: any) {
        return this._size > 0;
    }
    merge_x(from: any, into: any) {
        // Merge `from` into `into`, and then delete `from`.
        for (var [y_key, x] of this.map) {
            x.set(into, x.get(into).concat(x.get(from)));
            x.delete(from);
        }
        this.x_headers.splice(this.x_headers.indexOf(from));
    }
    size() { // Seems easier than tracking a size attr in PhonemeArray. TODO: getter
        return this._size;
    }
    to_json() {
        var tmp: any[] = [];
        for (let y of this.map.entries()) {
            var [y_header, y_contents] = y;
            var row: any[] = [];
            for (let x of y_contents.entries()) {
                var [x_header, x_contents] = x;
                row.push(x_contents.sort(this.order.bind(this)).map(build_seg_obj));
            }
            tmp.push(row);
        }
        return {
            'size': this._size
        ,   'contents': tmp
        }
    }
    get_y_x(p: any) {
        // Get whatever features are used for the y and x axes on this grid.
        if (this.phoneme_klass === 'consonant' || this.phoneme_klass === 'click') return [p.manner, p.place];
        if (this.phoneme_klass === 'vowel') return [p.height, p.frontness];
    }
    order(a: any, b: any) {
        if (this.phoneme_klass === 'consonant' || this.phoneme_klass === 'click') {
            return order_segments(a, b, [
                    'voicing'
                ,   'pharyngeal_configuration'
                ,   'airstream_mechanism'
                ,   'duration'
                ,   'strength'
                ]);
        }
        if (this.phoneme_klass === 'vowel') {
            return order_segments(a, b, [
                    'roundness'
                ,   'nasality'
                ,   'length'
                ]); // TODO
        }
    }
    flatten() {
        var tmp: any[] = [];
        var map_entries = Array.from(this.map.entries());

        // This way we get 'a e o i u' instead of 'i u e o a'.
        if (this.phoneme_klass === 'vowel' || this.phoneme_klass === 'diphthong') {
            map_entries = map_entries.reverse();
        }

        for (let y of map_entries) {
            var [y_header, y_contents] = y;

            for (let x of y_contents as any) {
                var [x_header, x_contents] = x;

                tmp = tmp.concat(x_contents.sort(this.order.bind(this)).map(build_seg_obj));
            }
        }

        return tmp;
    }
}

// We want tones to also have a to_html, so we'll make a one-dimensional array too.
class PhonemeArray {
    phonemes: any[]

    constructor(phonemes: any[]) {
        this.phonemes = phonemes
    }
    to_json() {
        return {'size': this.phonemes.length, 'contents': this.flatten()}
    }
    size() {
        return this.phonemes.length;
    }
    flatten() {
        return this.phonemes.sort((a: any, b: any) => lexicographic_order(a.phoneme, b.phoneme)).map(build_seg_obj);
    }
}

function order_segments(a: any, b: any, feature_order: string[]): number {
    for (let f of feature_order) {
        if (!a.hasOwnProperty(f) || !b.hasOwnProperty(f) || !a[f].hasOwnProperty('order')
            || !b[f].hasOwnProperty('order')) {continue};
        if (a[f].order < b[f].order) return -1;
        if (a[f].order > b[f].order) return 1;
    }
    return lexicographic_order(a.phoneme, b.phoneme);
}

function lexicographic_order(a: string, b: string): number {
    return a.localeCompare(b);
}
