// This could stand to be automated.
// See also: db_info.ts

// *** If you add any prop_columns here, document it in the client. ***

// Not every field needs to be searchable. Most of the IPHON source stuff (e.g. volume, number) isn't.
// This is basically arbitrary.

// Structure: 'field_name': ['table', 'column'] if the column name isn't the field name
//            'field_name': 'column' if the column name isn't the field name

import { IS_IPHON } from './env';

type PropColumns = Record<string, string | [string, string]>;

const PROP_COLUMNS: PropColumns = IS_IPHON ? {
    'inventory_id':     'doculects'
,   'language_name':    'doculects'
,   'glottocode':       'doculects'
,   'dialect':          'doculects'
,   'dialect_name':     'doculects'
,   'source_bibkey':    'doculects'
,   'source_url':       'doculects'
,   'source_doi':       'doculects'
,   'name':             'languages'
,   'iso6393':          'languages'
,   'family':           'languages'
,   'genus':            'languages'
,   'macroarea':        'languages'
,   'country_id':       ['countries', 'id']
,   'country':          ['countries', 'name']
} : {
    'id':            'doculects'
,   'source':        'doculects'
,   'glottocode':    'doculects'
,   'iso6393':       'doculects'
,   'language_name': 'doculects'
,   'family':        'languages'
,   'genus':         'languages'
,   'macroarea':     'languages'
,   'country_id':    ['countries', 'id']
,   'country':       ['countries', 'name']
};

/** Finds the table that contains information on a given property name.
    Pshrimp abstracts away from tables, so each propqueryable column should have a different name.
*/
export function table(prop_name: string): string {
    const col = PROP_COLUMNS[prop_name];
    if (typeof col === 'string') return col;
    if (typeof col === 'object') return col[0];
    throw new Error('Undefined property table'); // TODO define an error for this?
}

/** Finds the column name that contains information on a given property name.
*/
export function column(prop_name: string): string {
    const col = PROP_COLUMNS[prop_name];
    if (typeof col === 'string') return prop_name;
    if (typeof col === 'object') return col[1];
    throw new Error('Undefined property column');
}
