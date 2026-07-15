const fs = require('fs');
const path = require('path');

const directory = "c:/bozorchi/frontend";

fs.readdirSync(directory).forEach(filename => {
    if (filename.endsWith('.html')) {
        const filepath = path.join(directory, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        
        let modified = false;

        // Pattern 1: h-8 w-8 rounded-lg bg-primary...
        const p1 = /<div class="h-8 w-8 rounded-lg bg-primary flex items-center justify-center mr-3 shadow-md">\s*<i class="fas fa-shopping-bag[^>]*><\/i>\s*<\/div>/g;
        if (p1.test(content)) {
            content = content.replace(p1, '<img src="images/logo.png" alt="Bozorchi Logo" class="h-8 w-8 rounded-lg mr-3 shadow-md object-contain">');
            modified = true;
        }

        // Pattern 2: w-8 h-8 rounded-full bg-primary...
        const p2 = /<div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">\s*<i class="fas fa-shopping-bag[^>]*><\/i>\s*<\/div>/g;
        if (p2.test(content)) {
            content = content.replace(p2, '<img src="images/logo.png" alt="Bozorchi Logo" class="w-8 h-8 rounded-full shadow-md object-contain">');
            modified = true;
        }

        // Pattern 3: login.html large logo
        const p3 = /<div class="w-20 h-20 bg-primary\/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-\[0_0_30px_rgba\(16,185,129,0\.3\)\]">\s*<i class="fas fa-shopping-bag[^>]*><\/i>\s*<\/div>/g;
        if (p3.test(content)) {
            content = content.replace(p3, '<img src="images/logo.png" alt="Bozorchi Logo" class="w-20 h-20 rounded-2xl mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)] object-cover">');
            modified = true;
        }
        
        // Let's also check if any raw fa-shopping-bag exists and isn't caught
        const p4 = /<i class="fas fa-shopping-bag[^>]*><\/i>/g;
        if (p4.test(content)) {
            // we will just replace the icon with an image if it's not wrapped in those specific divs
            content = content.replace(p4, '<img src="images/logo.png" alt="Logo" class="h-6 w-6 object-contain inline-block">');
            modified = true;
        }

        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Updated ${filename}`);
        }
    }
});
