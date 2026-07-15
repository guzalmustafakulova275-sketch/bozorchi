const fs = require('fs');
const path = require('path');

const jsDir = "c:/bozorchi/frontend/js";
const htmlDir = "c:/bozorchi/frontend";

// 1. Update JS files
if (fs.existsSync(jsDir)) {
    fs.readdirSync(jsDir).forEach(filename => {
        if (filename.endsWith('.js')) {
            const filepath = path.join(jsDir, filename);
            let content = fs.readFileSync(filepath, 'utf8');
            let modified = false;

            // Change login.html to index.html in logout()
            if (content.includes("window.location.href = 'login.html'") && content.includes("removeItem('token')")) {
                content = content.replace(/window\.location\.href\s*=\s*'login\.html';/g, "window.location.href = 'index.html';");
                modified = true;
            }

            if (modified) {
                fs.writeFileSync(filepath, content, 'utf8');
                console.log(`Updated JS: ${filename}`);
            }
        }
    });
}

// 2. Update HTML files (add logout button to top right header)
const logoutBtn = `
        <button onclick="logout()" class="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors rounded-full" title="Tizimdan chiqish">
          <i class="fas fa-sign-out-alt text-lg"></i>
        </button>
      </div>`;

fs.readdirSync(htmlDir).forEach(filename => {
    if (filename.endsWith('.html') && filename !== 'index.html' && filename !== 'login.html' && filename !== 'register.html') {
        const filepath = path.join(htmlDir, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        let modified = false;

        // The header contains <div class="flex items-center gap-4">
        // Which ends with </div> just before </header>
        // Let's replace the </div> that closes the gap-4 container.
        
        // This is tricky using simple regex because of nested divs.
        // But we know it's right before `</header>`.
        // Usually it's:
        //       </div>
        //     </header>
        
        // Let's look for `<i class="fas fa-bell` which is inside that gap-4 container.
        // After that, there is `</button>` and then `</div>`.
        // Let's do a replace:
        
        const pattern = /<button class="relative p-2 text-gray-400[^>]*>[\s\S]*?<i class="fas fa-bell[^>]*><\/i>[\s\S]*?<\/button>\s*<\/div>/g;
        
        if (pattern.test(content)) {
             // check if we already added it
             if (!content.includes('fa-sign-out-alt text-lg')) {
                 content = content.replace(pattern, (match) => {
                     // remove the last </div> from match and add our button + </div>
                     return match.substring(0, match.lastIndexOf('</div>')) + 
                     `  <button onclick="logout()" class="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors rounded-full" title="Tizimdan chiqish">
          <i class="fas fa-sign-out-alt text-lg"></i>
        </button>\n      </div>`;
                 });
                 modified = true;
             }
        }
        
        // What about products.html?
        // Let's check products.html header
        // products.html doesn't have the bell icon! It has a "Yangi qo'shish" button.
        // Let's replace </header> by inserting before it if it's the gap-4 div.
        const headerEndPattern = /<\/div>\s*<\/header>/;
        if (headerEndPattern.test(content) && !content.includes('fa-sign-out-alt text-lg') && !content.includes('class="fas fa-bell')) {
            content = content.replace(headerEndPattern, `  <button onclick="logout()" class="p-2 ml-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors rounded-full" title="Tizimdan chiqish">
          <i class="fas fa-sign-out-alt text-lg"></i>
        </button>\n      </div>\n    </header>`);
            modified = true;
        }

        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Updated HTML: ${filename}`);
        }
    }
});
