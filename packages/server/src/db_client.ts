import { Client, type ClientConfig } from 'pg';
import { IS_IPHON } from './env';

// Use DATABASE_URL from environment if available
let client_props: ClientConfig;
if (process.env.DATABASE_URL) {
	client_props = {
		connectionString: process.env.DATABASE_URL,
		// Enable SSL for production environments
		ssl: process.env.NODE_ENV === 'production' ? {
			rejectUnauthorized: false
		} : false
	}
} else {
	// Fallback to legacy configuration for backwards compatibility
	client_props = {
		user: process.env.POSTGRES_USER || 'postgres',
		password: process.env.POSTGRES_PASSWORD || 'postgres',
		host: process.env.POSTGRES_HOST || 'localhost',
		port: +(process.env.POSTGRES_PORT || 5432)
	}
	if (IS_IPHON) {
		client_props.database = 'indexphonemica'
	} else {
		client_props.database = 'pshrimp'
	}
}

const client = new Client(client_props);

module.exports = client;
