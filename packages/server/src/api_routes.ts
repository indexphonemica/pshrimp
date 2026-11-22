import type { Request, Response, NextFunction } from 'express';

const client = require('./db_client');

const psentence = require('./parse');
const psherlock = require('./search');

const utils = require('./utils');
const wrapAsync = utils.wrapAsync;

const logging = require('./logging');

const express = require('express'), router = express.Router();

router.get('/query/:query', wrapAsync(async function (req: Request, res: Response) {
	// :query is a single named segment, never a wildcard, so it's always a string
	// (Express's types allow string[] generically to account for wildcard route params)
	const query_text = decode(req.params.query as string).replace(/lateral/g, 'lateralis'); // Postgres reserved keyword workaround

	logging.log_request("/query/:query", req);

	res.set({'Access-Control-Allow-Origin': '*'}) // TODO CORS middleware if we ever need it

	let results;
	try {
		const query = psentence.parse(query_text);
		results = await psherlock.search(query, client.query.bind(client));
	} catch (err: any) {
		res.status(500).json({"error": err.toString()});
		logging.error(err);
		return;
	}

	res.json(results);
}))

router.get('/language/:language', wrapAsync(async function (req: Request, res: Response) {
	logging.log_request("/language/:language", req)

	res.set({'Access-Control-Allow-Origin': '*'})

	let doculect;
	try {
		doculect = await utils.get_doculect(client, req.params.language);
	} catch (err: any) {
		res.status(500).send({"error": err.toString()});
		console.error(err);
		return;
	}

	res.send(doculect);
}))

router.use(function (req: Request, res: Response, _next: NextFunction) {
	logging.error("404 Not Found: " + JSON.stringify(req))
	res.status(404).send({"error": "404 Not Found"});
	return;
})

function decode(thing: string): string {
	return decodeURIComponent(thing.replace(/\\e/g,'=').replace(/\\\+/g,'&').replace(/\\\\/g,'\\'));
}

module.exports = router;
