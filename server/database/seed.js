const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
    const counts = await db.get('SELECT COUNT(*) c FROM teams');
    const adminPassword = process.env.ADMIN_PASSWORD;
    const resetData = process.env.RESET_DATA === 'true';

    if (counts.c > 0 && !resetData) {
        if (adminPassword !== undefined) {
            if (adminPassword.length < 12) throw new Error('Set ADMIN_PASSWORD to a value with at least 12 characters.');
            await db.run(
                `INSERT INTO admins(username,password_hash,name) VALUES(?,?,?)
                 ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash`,
                ['admin', await bcrypt.hash(adminPassword, 12), 'League Administrator']
            );
            console.log('Database already seeded. Admin password updated.');
        } else {
            console.log('Database already seeded');
        }
        return;
    }

    if (!adminPassword || adminPassword.length < 12) throw new Error('Set ADMIN_PASSWORD to a value with at least 12 characters before seeding.');

    if (resetData) {
        await db.transaction([
            async () => db.run('DELETE FROM goals'),
            async () => db.run('DELETE FROM player_awards'),
            async () => db.run('DELETE FROM matches'),
            async () => db.run('DELETE FROM players'),
            async () => db.run('DELETE FROM teams'),
            async () => db.run('DELETE FROM faculties')
        ]);
    }

    await db.run('DELETE FROM admins');
    await db.run('INSERT INTO admins(username,password_hash,name) VALUES(?,?,?)', ['admin', await bcrypt.hash(adminPassword, 12), 'League Administrator']);

    const facultyIds = [];
    for (const name of db.fixedFaculties) {
        await db.run(
            'INSERT INTO faculties(name,short_name,color) VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET short_name=excluded.short_name,color=excluded.color',
            [name, name.split(' ')[0], '#155EEF']
        );
        const faculty = await db.get('SELECT id FROM faculties WHERE name=?', [name]);
        facultyIds.push(faculty.id);
    }

    const facultyIdByName = {};
    db.fixedFaculties.forEach((name, index) => facultyIdByName[name] = facultyIds[index]);

    const teams = [
        ['تعدين', 'Mining Engineering', 'B', '/uploads/1797878227211-IMG_9513.JPG'],
        ['زراعية', 'Agricultural Engineering', 'A', '/uploads/1797878666980-IMG_9518.PNG'],
        ['كهربا', 'Electrical Engineering', 'B', '/uploads/1797878508933-IMG_9516.JPG'],
        ['كيميائية', 'Chemical Engineering', 'B', '/uploads/1797878429819-photo_2026-12-21_20-39-55.jpg'],
        ['مدنية', 'Civil Engineering', 'B', '/uploads/1797879615975-photo_2_2026-12-21_20-55-23.jpg'],
        ['مساحة', 'Surveying Engineering', 'A', '/uploads/1797878180564-IMG_9515.JPG'],
        ['ميكانيكا', 'Mechanical Engineering', 'A', '/uploads/1797878139352-IMG_9517.JPG'],
        ['نفط', 'Mining Engineering', 'A', '/uploads/1797879993321-photo_1_2026-12-21_20-55-23.jpg']
    ];

    const teamIds = {};
    for (const [name, facultyName, groupCode, logo] of teams) {
        const group = await db.get('SELECT id FROM groups WHERE code=?', [groupCode]);
        const r = await db.run(
            'INSERT INTO teams(name,faculty_id,group_id,logo,description) VALUES(?,?,?,?,?)',
            [name, facultyIdByName[facultyName], group.id, logo, '']
        );
        teamIds[name] = r.id;
    }

    await db.run(
        'INSERT INTO players(team_id,full_name,jersey_number,position,photo) VALUES(?,?,?,?,?)',
        [teamIds['ميكانيكا'], 'Testeto', 7, 'GK', null]
    );

    console.log(resetData ? 'Database reset and seed complete. Admin username: admin' : 'Seed complete. Admin username: admin');
}

if (require.main === module) {
    seed().catch(e => { console.error(e); process.exit(1) });
}

module.exports = seed;
