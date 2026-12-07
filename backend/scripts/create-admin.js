// create-admin.js — run with: node create-admin.js
import bcrypt from 'bcryptjs';
import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const { Pool } = pg;

const pool = new Pool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME     || 'CodeGenius',
    user:     process.env.DB_USER     || 'postgres',
    password: process.env.DB_PASSWORD || '8655',
});

// ── Admin credentials ──────────────────────────────────
const ADMIN_EMAIL    = 'admin@codegenius.com';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME     = 'CodeGenius Admin';
// ──────────────────────────────────────────────────────

async function createAdmin() {
    const client = await pool.connect();
    try {
        // Check if admin already exists
        const existing = await client.query(
            'SELECT id, email FROM users WHERE email = $1',
            [ADMIN_EMAIL.toLowerCase()]
        );

        if (existing.rows.length > 0) {
            console.log(`\n✅ Admin already exists:`);
            console.log(`   Email : ${existing.rows[0].email}`);
            console.log(`   ID    : ${existing.rows[0].id}`);
            console.log('\n📝 Login with:');
            console.log(`   Email    : ${ADMIN_EMAIL}`);
            console.log(`   Password : ${ADMIN_PASSWORD}`);
            return;
        }

        // Hash password
        const salt         = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, salt);

        // Insert admin user
        const result = await client.query(
            `INSERT INTO users (email, password_hash, full_name, role, created_at)
             VALUES ($1, $2, $3, 'Admin', NOW())
             RETURNING id, email, full_name, role`,
            [ADMIN_EMAIL.toLowerCase(), passwordHash, ADMIN_NAME]
        );

        const admin = result.rows[0];

        console.log('\n🎉 Admin user created successfully!');
        console.log('─'.repeat(40));
        console.log(`   Name     : ${admin.full_name}`);
        console.log(`   Email    : ${admin.email}`);
        console.log(`   Role     : ${admin.role}`);
        console.log(`   ID       : ${admin.id}`);
        console.log('─'.repeat(40));
        console.log('\n📱 Login credentials:');
        console.log(`   Email    : ${ADMIN_EMAIL}`);
        console.log(`   Password : ${ADMIN_PASSWORD}`);
        console.log('\n✅ Use these on the app or website Admin login.\n');

    } catch (error) {
        console.error('\n❌ Error creating admin:', error.message);
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

createAdmin();
