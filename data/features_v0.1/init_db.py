import os
import psycopg2

# Harmonize with Pshrimp for now; fix them both later.
DOCULECT_NAME_COL = 'language_name'
DOC_SEG_JOIN_TBL  = 'doculect_segments'
SEGMENT_COL       = 'phoneme'

schema = '''\
    languages (                                 \
        id SERIAL PRIMARY KEY,                  \
        name VARCHAR(255),                      \
        glottocode VARCHAR(255) NOT NULL,       \
        iso6393 VARCHAR(255),                   \
        family VARCHAR(255),                    \
        genus VARCHAR(255),                     \
        macroarea VARCHAR(255),                 \
        latitude FLOAT,                         \
        longitude FLOAT                         \
    )
    doculects (                                                  \
        id SERIAL PRIMARY KEY,                                   \
        inventory_id VARCHAR(255) NOT NULL,                      \
        {DOCULECT_NAME_COL} VARCHAR(255) NOT NULL,               \
        glottocode VARCHAR(255) NOT NULL,                        \
        dialect VARCHAR(255),                                    \
        dialect_name VARCHAR(255),                               \
                                                                 \
        notes TEXT,                                              \
                                                                 \
        source_bibkey VARCHAR(255),                              \
        source_url TEXT,                                         \
        source_author TEXT,                                      \
        source_doi VARCHAR(255),                                 \
        source_title VARCHAR(255),                               \
        source_publisher VARCHAR(255),                           \
        source_volume VARCHAR(255),                              \
        source_number VARCHAR(255),                              \
        source_year INTEGER,                                     \
        source_pages VARCHAR(255)                                \
    )                                   
    countries (                               \
        id VARCHAR(255) PRIMARY KEY,          \
        name VARCHAR(255) NOT NULL            \
    )
    languages_countries (                                  \
        language_id INTEGER NOT NULL,                      \
        country_id VARCHAR(255) NOT NULL,                  \
        FOREIGN KEY(language_id) REFERENCES languages(id), \
        FOREIGN KEY(country_id) REFERENCES countries(id),  \
        UNIQUE(language_id, country_id)                    \
    )
    segments (                                         \
        id SERIAL PRIMARY KEY,                         \
        {SEGMENT_COL} VARCHAR(255) NOT NULL,           \
        glyph_id VARCHAR(255),                         \
        segment_class VARCHAR(255) NOT NULL,           \
        tone VARCHAR(255) NOT NULL,                    \
        stress VARCHAR(255) NOT NULL,                  \
        syllabic VARCHAR(255) NOT NULL,                \
        short VARCHAR(255) NOT NULL,                   \
        long VARCHAR(255) NOT NULL,                    \
        consonantal VARCHAR(255) NOT NULL,             \
        sonorant VARCHAR(255) NOT NULL,                \
        continuant VARCHAR(255) NOT NULL,              \
        delayed_release VARCHAR(255) NOT NULL,         \
        approximant VARCHAR(255) NOT NULL,             \
        tap VARCHAR(255) NOT NULL,                     \
        trill VARCHAR(255) NOT NULL,                   \
        nasal VARCHAR(255) NOT NULL,                   \
        lateralis VARCHAR(255) NOT NULL,               \
        labial VARCHAR(255) NOT NULL,                  \
        round VARCHAR(255) NOT NULL,                   \
        labiodental VARCHAR(255) NOT NULL,             \
        coronal VARCHAR(255) NOT NULL,                 \
        anterior VARCHAR(255) NOT NULL,                \
        distributed VARCHAR(255) NOT NULL,             \
        strident VARCHAR(255) NOT NULL,                \
        dorsal VARCHAR(255) NOT NULL,                  \
        high VARCHAR(255) NOT NULL,                    \
        low VARCHAR(255) NOT NULL,                     \
        front VARCHAR(255) NOT NULL,                   \
        back VARCHAR(255) NOT NULL,                    \
        tense VARCHAR(255) NOT NULL,                   \
        retracted_tongue_root VARCHAR(255) NOT NULL,   \
        advanced_tongue_root VARCHAR(255) NOT NULL,    \
        periodic_glottal_source VARCHAR(255) NOT NULL, \
        epilaryngeal_source VARCHAR(255) NOT NULL,     \
        spread_glottis VARCHAR(255) NOT NULL,          \
        constricted_glottis VARCHAR(255) NOT NULL,     \
        fortis VARCHAR(255) NOT NULL,                  \
        ejective VARCHAR(255) NOT NULL,                \
        implosive VARCHAR(255) NOT NULL,               \
        click VARCHAR(255) NOT NULL                    \
    )
    {DOC_SEG_JOIN_TBL} (                                     \
        id SERIAL PRIMARY KEY,                               \
        doculect_id INTEGER NOT NULL,                        \
        segment_id INTEGER NOT NULL,                         \
        marginal BOOLEAN,                                    \
        loan BOOLEAN,                                        \
        FOREIGN KEY(doculect_id) REFERENCES doculects(id),   \
        FOREIGN KEY(segment_id) REFERENCES segments(id),     \
        UNIQUE (doculect_id, segment_id)                     \
    )
    allophones (                                                           \
        id SERIAL PRIMARY KEY,                                             \
        doculect_segment_id INTEGER NOT NULL,                              \
        allophone_id INTEGER NOT NULL,                                     \
        variation BOOLEAN NOT NULL,                                        \
        compound VARCHAR(255),                                             \
        environment VARCHAR(255),                                          \
        FOREIGN KEY(doculect_segment_id) REFERENCES {DOC_SEG_JOIN_TBL}(id),\
        FOREIGN KEY(allophone_id) REFERENCES segments(id)                  \
    )\
'''.format(DOCULECT_NAME_COL=DOCULECT_NAME_COL, SEGMENT_COL=SEGMENT_COL, DOC_SEG_JOIN_TBL=DOC_SEG_JOIN_TBL)

# -----------
# -- utils --
# -----------

def init_db():
    # Use DATABASE_URL from environment if available
    conn_string = os.environ.get('DATABASE_URL', "dbname=indexphonemica user=postgres password=postgres")
    conn = psycopg2.connect(conn_string)
    sql = conn.cursor()
    build_schema = [f'CREATE TABLE IF NOT EXISTS {table}' for table in schema.split('\n')]
    for t in build_schema:
        sql.execute(t)
    conn.commit()
    return (conn, sql)