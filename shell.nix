{ pkgs ? import <nixpkgs> {} }:

pkgs.mkShell {
  buildInputs = with pkgs; [
    # Development tools
    nodejs_24

    # Container runtime
    docker
    docker-compose

    # Utilities
    git
  ];

  shellHook = ''
    echo "Pshrimp development environment"
    echo "Node version: $(node --version)"
    echo "npm version: $(npm --version)"
    echo ""
    echo "Run 'npm run' to see available commands"
  '';
}
