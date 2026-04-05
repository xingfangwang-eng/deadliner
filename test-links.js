const https = require('https');
const http = require('http');

// 要测试的外部链接
const links = [
  'https://www.paypal.com/paypalme/xingfangwang',
  'https://api.example.com/data',
  'https://schema.org',
  'http://localhost:3000',
  'http://localhost:3000/solutions',
  'http://localhost:3000/trello-too-complicated-for-simple-tasks'
];

// 测试链接函数
function testLink(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    protocol.get(url, (response) => {
      resolve({ url, statusCode: response.statusCode });
    }).on('error', (error) => {
      resolve({ url, error: error.message });
    });
  });
}

// 测试所有链接
async function testAllLinks() {
  console.log('Testing external links...');
  console.log('================================');
  
  const results = await Promise.all(links.map(testLink));
  
  results.forEach((result) => {
    if (result.error) {
      console.log(`❌ ${result.url} - ERROR: ${result.error}`);
    } else if (result.statusCode === 200) {
      console.log(`✅ ${result.url} - ${result.statusCode}`);
    } else {
      console.log(`⚠️  ${result.url} - ${result.statusCode}`);
    }
  });
  
  console.log('================================');
  console.log('Test completed.');
}

// 运行测试
testAllLinks();
