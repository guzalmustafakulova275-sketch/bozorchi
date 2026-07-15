const fs = require('fs');
const path = require('path');

const directory = "c:/bozorchi/frontend";

fs.readdirSync(directory).forEach(filename => {
    if (filename.endsWith('.html')) {
        const filepath = path.join(directory, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        let modified = false;

        // The issue is flexbox min-width: auto on main.
        // We must add min-w-0 to the main element so it can shrink below the table's 700px width.
        const mainRegex = /<main class="flex-1 flex flex-col h-screen relative bg-darkBg[^"]*">/g;
        if (mainRegex.test(content)) {
            content = content.replace(mainRegex, '<main class="flex-1 flex flex-col h-screen relative bg-darkBg min-w-0">');
            modified = true;
        }

        // Just to be absolutely safe, let's also ensure overflow-x-hidden is removed if it was added, 
        // as min-w-0 fixes the root cause and we might want horizontal scroll on the table, not cut off.
        // Wait, overflow-x-hidden on main is fine, it prevents unwanted body scroll.
        // Let's keep min-w-0 on main.
        
        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Added min-w-0 to ${filename}`);
        }
    }
});
