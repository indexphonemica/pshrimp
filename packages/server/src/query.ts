export class Query {
    contains: boolean;
    term: string | Record<string, string>;
    num: number | null;
    gtlt: string;
    kind: 'query';
    include_marginal: boolean;
    include_loan: boolean;

    constructor(contains = true, term: string | Record<string, string> = '', num: number | null = null, gtlt = '=') {
        this.contains = contains;
        this.term = term;
        this.num = num;
        this.gtlt = gtlt;
        this.kind = 'query';
        this.include_marginal = true; // we parse the filters later and mutate the Query object
        this.include_loan     = true;
    }
}

export class QueryTree {
    left: QueryNode;
    relation: string;
    right: QueryNode;
    kind: 'tree';

    constructor(left: QueryNode, relation: string, right: QueryNode) {
        this.left = left;
        this.relation = relation;
        this.right = right;
        this.kind = 'tree';
    }
}

export class PropertyQuery {
    column: string;
    value: string;
    table: string;
    contains: boolean;
    kind: 'propertyquery';

    constructor(prop_name: string, prop_value: string, table_name: string, contains = true) {
        // Queries on the table `languages` instead of `segments`.
        this.column = prop_name;
        this.value = prop_value;
        this.table = table_name;
        this.contains = contains;
        this.kind = 'propertyquery';
    }
}

export class AllophoneQuery {
    left: string | Record<string, string>;
    right: string | Record<string, string> | null;
    strict: boolean;
    kind: 'allophonequery';

    constructor(left: string | Record<string, string>, right: string | Record<string, string> | null, strict = false) {
        // We don't support strictness yet.
        this.left = left;
        this.right = right;
        this.strict = strict;
        this.kind = 'allophonequery';
    }
}

export type QueryNode = Query | QueryTree | PropertyQuery | AllophoneQuery;
