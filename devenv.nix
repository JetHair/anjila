{ pkgs, lib, config, inputs, ... }:

{
  env = {
    NODE_ENV = "development";
    PUBLIC_APP_URL = "http://localhost:4321";
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
    PLAYWRIGHT_BROWSERS_PATH = "${pkgs.playwright-driver.browsers}";
  };

  packages = with pkgs; [
    git
    jq
    curl
    antigravity-cli
    gh
    playwright-driver.browsers
  ];

  languages = {
    javascript = {
      enable = true;
      package = pkgs.nodejs_22;
      pnpm.enable = true;
    };
    typescript.enable = true;
  };

  processes = {
    # Astro dev server with Cloudflare Pages adapter bindings
    astro.exec = "pnpm dev --port 4321";
    
  };

  scripts = {

    mcp-check.exec = ''
      echo "Checking MCP dependencies..."
    '';
  };

  git-hooks.hooks = {
    prettier = {
      enable = true;
      types_or = [ "javascript" "jsx" "ts" "tsx" "css" "json" "markdown" ];
    };
    eslint.enable = true;
  };

  enterShell = ''
    # Load secrets from .env.local if present
    if [ -f .env.local ]; then
      set -a
      source .env.local
      set +a
    fi

    echo "🚀 Astro + Supabase + Cloudflare environment loaded!"
    echo "👉 Run 'db-start' to boot Supabase, then 'devenv up' for Astro + Stripe webhooks."
  '';
}

