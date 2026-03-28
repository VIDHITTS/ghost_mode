import { getLiveStats, getAttendance } from './lib/newton.js';

async function test() {
  console.log('Testing Newton MCP connection...\n');
  
  try {
    console.log('1. Fetching live stats...');
    const stats = await getLiveStats();
    console.log('Live Stats:', JSON.stringify(stats, null, 2));
    console.log('\n');
    
    console.log('2. Fetching attendance...');
    const attendance = await getAttendance();
    console.log('Attendance:', JSON.stringify(attendance, null, 2));
    console.log('\n');
    
    console.log('✅ Test complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

test();
