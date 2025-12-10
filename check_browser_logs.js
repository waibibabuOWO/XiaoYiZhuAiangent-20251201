// 检查浏览器控制台日志
const puppeteer = require('puppeteer');

async function checkBrowserLogs() {
  try {
    // 启动浏览器
    const browser = await puppeteer.launch({
      headless: false, // 显示浏览器窗口以便观察
      devtools: true // 打开开发者工具
    });
    
    // 创建新页面
    const page = await browser.newPage();
    
    // 设置视口大小
    await page.setViewport({ width: 1280, height: 800 });
    
    // 启用请求拦截
    await page.setRequestInterception(true);
    
    // 监听请求
    page.on('request', request => {
      console.log('\n📤 请求:', request.method(), request.url());
      request.continue();
    });
    
    // 监听响应
    page.on('response', async response => {
      const url = response.url();
      const status = response.status();
      console.log('\n📥 响应:', status, url);
      
      // 如果是获取会话消息的请求，打印响应内容
      if (url.includes('/conversations/') && url.includes('/messages')) {
        try {
          const responseBody = await response.text();
          console.log('响应内容:', responseBody);
        } catch (error) {
          console.error('解析响应内容失败:', error);
        }
      }
    });
    
    // 监听控制台日志
    page.on('console', msg => {
      const type = msg.type();
      const text = msg.text();
      
      if (type === 'error') {
        console.error('❌ 浏览器控制台错误:', text);
      } else if (type === 'warn') {
        console.warn('⚠️  浏览器控制台警告:', text);
      } else {
        console.log('ℹ️  浏览器控制台日志:', text);
      }
      
      // 打印所有参数
      const args = msg.args();
      args.forEach(arg => {
        arg.jsonValue().then(value => {
          if (value && typeof value === 'object') {
            console.log('   参数:', JSON.stringify(value, null, 2));
          }
        }).catch(() => {
          // 忽略无法解析的参数
        });
      });
    });
    
    // 导航到应用首页
    await page.goto('http://localhost:4200');
    
    // 等待用户操作
    console.log('\n✅ 浏览器已打开，正在监听日志...');
    console.log('请在浏览器中进行操作，观察控制台日志。');
    console.log('按 Ctrl+C 终止程序。');
    
    // 保持程序运行
    await new Promise(() => {});
    
    // 关闭浏览器
    await browser.close();
    
  } catch (error) {
    console.error('❌ 程序执行失败:', error);
  }
}

// 运行程序
checkBrowserLogs();