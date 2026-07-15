const fs = require('fs');
const path = require('path');

const directory = "c:/bozorchi/frontend";

fs.readdirSync(directory).forEach(filename => {
    if (filename.endsWith('.html') && filename !== 'debts.html' && filename !== 'index.html' && filename !== 'login.html' && filename !== 'register.html') {
        const filepath = path.join(directory, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        let modified = false;

        // Fix main container
        if (content.includes('<main class="flex-1 flex flex-col h-screen relative bg-darkBg">')) {
            content = content.replace('<main class="flex-1 flex flex-col h-screen relative bg-darkBg">', '<main class="flex-1 flex flex-col h-screen relative bg-darkBg w-full overflow-x-hidden">');
            modified = true;
        }

        // Fix header width
        if (content.includes('sticky top-0 z-10">')) {
            content = content.replace('sticky top-0 z-10">', 'sticky top-0 z-10 w-full">');
            modified = true;
        }

        // Fix scrollable container
        // Match: <div class="flex-1 overflow-y-auto p-4 md:p-8 ... pb-28 md:pb-20">
        const scrollRegex = /<div class="flex-1 overflow-y-auto ([^"]*)">/g;
        if (scrollRegex.test(content)) {
            content = content.replace(scrollRegex, (match, p1) => {
                if (!p1.includes('overflow-x-hidden')) {
                    return `<div class="flex-1 overflow-y-auto overflow-x-hidden w-full ${p1}">`;
                }
                return match;
            });
            modified = true;
        }

        // Fix table cards overflow blowout
        if (content.includes('class="bg-darkCard rounded-2xl p-4 md:p-6 border border-white/5"')) {
            content = content.replace(/class="bg-darkCard rounded-2xl p-4 md:p-6 border border-white\/5"/g, 'class="bg-darkCard rounded-2xl p-4 md:p-6 border border-white/5 w-full"');
            modified = true;
        }

        // Check if there is an overflow-x-auto missing w-full
        if (content.includes('class="overflow-x-auto"')) {
             content = content.replace(/class="overflow-x-auto"/g, 'class="overflow-x-auto w-full"');
             modified = true;
        }

        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Fixed blowout in ${filename}`);
        }
    }
});
