const fs = require('fs');
const path = require('path');

const directory = "c:/bozorchi/frontend";

fs.readdirSync(directory).forEach(filename => {
    if (filename.endsWith('.html')) {
        const filepath = path.join(directory, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        
        let modified = false;

        // Make paddings responsive
        if (content.includes('class="flex-1 overflow-y-auto p-8')) {
            content = content.replace(/class="flex-1 overflow-y-auto p-8/g, 'class="flex-1 overflow-y-auto p-4 md:p-8');
            modified = true;
        }
        
        if (content.includes('px-8')) {
            content = content.replace(/px-8/g, 'px-4 md:px-8');
            modified = true;
        }

        // Adjust header height on mobile
        if (content.includes('h-20 glass-card')) {
            content = content.replace(/h-20 glass-card/g, 'h-16 md:h-20 glass-card');
            modified = true;
        }

        // Make modal padding responsive
        if (content.includes('p-8 rounded-3xl')) {
            content = content.replace(/p-8 rounded-3xl/g, 'p-6 md:p-8 rounded-3xl');
            modified = true;
        }
        
        if (content.includes('p-6 border')) {
             content = content.replace(/p-6 border/g, 'p-4 md:p-6 border');
             modified = true;
        }

        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Responsive classes added to ${filename}`);
        }
    }
});
