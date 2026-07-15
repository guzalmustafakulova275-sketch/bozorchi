const fs = require('fs');
const path = require('path');

const directory = "c:/bozorchi/frontend";

const navHTML = `
  <!-- Mobile Bottom Navigation -->
  <nav class="md:hidden fixed bottom-0 left-0 w-full bg-[#075940] rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-50 px-6 py-2 pb-5">
    <div class="flex justify-between items-end">
      
      <a href="dashboard.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors pt-4 w-12">
        <i class="fas fa-home text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Home</span>
      </a>

      <a href="debts.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors pt-4 w-12">
        <i class="fas fa-wallet text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Wallet</span>
      </a>

      <!-- Center Elevated Button -->
      <div class="relative flex justify-center w-16">
        <a href="sales.html" class="absolute -top-14 bg-accent w-16 h-16 rounded-full flex items-center justify-center text-[#075940] text-2xl shadow-xl shadow-accent/20 border-[6px] border-darkBg hover:scale-105 transition-transform z-50">
          <i class="fas fa-paper-plane -ml-1"></i>
        </a>
      </div>

      <a href="#" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors pt-4 w-12">
        <i class="fas fa-chart-simple text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Analytics</span>
      </a>

      <a href="payments.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors pt-4 w-12">
        <i class="fas fa-credit-card text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Card</span>
      </a>

    </div>
  </nav>
`;

fs.readdirSync(directory).forEach(filename => {
    if (filename.endsWith('.html') && filename !== 'dashboard.html' && filename !== 'index.html' && filename !== 'login.html' && filename !== 'register.html') {
        const filepath = path.join(directory, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        
        let modified = false;

        // Skip if already has bottom navigation
        if (!content.includes('<!-- Mobile Bottom Navigation -->')) {
            // Insert before </main>
            if (content.includes('</main>')) {
                content = content.replace('</main>', navHTML + '\n  </main>');
                modified = true;
            } else if (content.includes('</body>')) {
                // some pages might not have <main>
                content = content.replace('</body>', navHTML + '\n</body>');
                modified = true;
            }

            // Also adjust pb-20 to pb-28 md:pb-20 for the main container padding
            const pb20Regex = /(class="[^"]*flex-1[^"]*overflow-y-auto[^"]*)\bpb-20\b([^"]*")/g;
            if (pb20Regex.test(content)) {
                content = content.replace(pb20Regex, '$1pb-28 md:pb-20$2');
            }
        }

        if (modified) {
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Updated ${filename}`);
        }
    }
});
