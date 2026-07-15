const fs = require('fs');
const path = require('path');

const htmlDir = "c:/bozorchi/frontend";

fs.readdirSync(htmlDir).forEach(filename => {
    if (filename.endsWith('.html') && filename !== 'index.html' && filename !== 'login.html' && filename !== 'register.html') {
        const filepath = path.join(htmlDir, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        let modified = false;

        // If it still doesn't have the logout button, add it.
        if (!content.includes('fa-sign-out-alt text-lg') && content.includes('</header>')) {
            // Find the last tag before </header>. If it's a button, put the logout button next to it.
            // Actually, we can just replace </header> with the logout button inside a flex container or just append it.
            // Since we want it in the top right, we can wrap the existing last element or just add it.
            // A simple way is to wrap whatever is at the right in a flex container if it isn't already, but that's hard with regex.
            // Let's just add it before </header> with an absolute or relative positioning, or just a simple flex.
            
            // Wait, most headers have: <header class="... flex items-center justify-between ...">
            // So the children are: 1. Left content (title), 2. Right content (button).
            // We can replace </header> with the logout button appended if we wrap the right content.
            // Let's just append: 
            // <button onclick="logout()" class="p-2 ml-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors rounded-full" title="Tizimdan chiqish"><i class="fas fa-sign-out-alt text-lg"></i></button>
            // But this will make it a 3rd child of the flex justify-between container, which messes up layout.
            // To fix layout, we should group the last child and the logout button.
            // Let's just use regex to group everything from the second child to the end.
            
            // Alternatively, just do this manually for the remaining 6 files.
            content = content.replace(/<button class="px-4 py-2 bg-primary(.*?)<\/button>\s*<\/header>/s, 
              `<div class="flex items-center gap-2"><button class="px-4 py-2 bg-primary$1</button>
              <button onclick="logout()" class="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors rounded-full" title="Tizimdan chiqish"><i class="fas fa-sign-out-alt text-lg"></i></button></div></header>`);
            
            modified = true;
        }

        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Fixed HTML: ${filename}`);
        }
    }
});
