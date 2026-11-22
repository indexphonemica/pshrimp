import type { Request, Response, NextFunction } from 'express';
import { IS_IPHON } from './env';

import path from 'path';
import express from 'express';
const app = express();
const port = process.env.PORT || 1337;

import { client } from './db_client';

import { router as web_router } from './web_routes'
import { router as api_router } from './api_routes'

// helpers
app.locals.format_author_list = function (author_list_str: string): string {
	// split into list of surnames
	// technically we should et al. on length > 3, but that takes up too much space
	const author_list_arr = author_list_str.split(';').map(s => s.split(',')[0].trim());
	if (author_list_arr.length > 2) {
		return `${author_list_arr[0]} et al.`;
	} else if (author_list_arr.length === 2) {
		return `${author_list_arr[0]} & ${author_list_arr[1]}`
	} else {
		return author_list_arr[0]
	}
}

app.use(function(_req: Request, res: Response, next: NextFunction) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// so we don't have to rewrite the views every time
if (IS_IPHON) {
	(global as any).IPHON_VERSION = '0.5.1';
	(global as any).IPHON_VERSION_RELEASE_DATE = '2020-05-30';
}

// Import web routes
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
if (IS_IPHON) app.use('/', web_router); // PHOIBLE has its own site
if (IS_IPHON) {
	app.use('/api', api_router);
} else {
	app.use('/', api_router);
}

// 404
app.use(function (_req: Request, res: Response, _next: NextFunction) {
	res.status(404).render('404');
})

client.connect()
 	.then(() => app.listen(port, () => console.log(`The great Pshrimp awaketh on port ${port}! IPHON: ${IS_IPHON}`)))
 	.catch((e: any) => console.error('connection error', e.stack))


process.on('exit', () => client.end());
