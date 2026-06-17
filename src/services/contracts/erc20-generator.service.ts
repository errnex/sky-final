import { parseUnits } from "viem";
import type { TokenLaunchConfig } from "@/types/token-launch";

function sanitizeIdentifier(value: string, fallback: string) {
  const cleaned = value.replace(/[^a-zA-Z0-9_]/g, "");
  const safe = cleaned.match(/^[a-zA-Z_]/) ? cleaned : `${fallback}${cleaned}`;
  return safe || fallback;
}

function sanitizeStringLiteral(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function validateTokenConfig(config: TokenLaunchConfig) {
  const errors: string[] = [];

  if (!config.name.trim()) errors.push("Token name is required.");
  if (!/^[A-Za-z0-9]{2,12}$/.test(config.symbol.trim())) {
    errors.push("Token symbol must be 2 to 12 alphanumeric characters.");
  }
  if (!config.initialSupply || Number(config.initialSupply) < 0) {
    errors.push("Initial supply must be zero or greater.");
  }
  if (!Number.isInteger(config.decimals) || config.decimals < 0 || config.decimals > 18) {
    errors.push("Decimals must be an integer between 0 and 18.");
  }

  return errors;
}

export function generateERC20Source(config: TokenLaunchConfig) {
  const errors = validateTokenConfig(config);
  if (errors.length) throw new Error(errors.join(" "));

  const symbol = config.symbol.trim().toUpperCase();
  const contractName = sanitizeIdentifier(`${symbol}Token`, "SailorToken");
  const initialSupplyWei = parseUnits(config.initialSupply, config.decimals);
  const needsOwner = config.ownable || config.mintable || config.pausable;

  const ownerState = needsOwner
    ? `
    address private _owner;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == _owner, "Ownable: caller is not the owner");
        _;
    }

    function owner() public view returns (address) {
        return _owner;
    }

    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Ownable: new owner is the zero address");
        address previousOwner = _owner;
        _owner = newOwner;
        emit OwnershipTransferred(previousOwner, newOwner);
    }`
    : "";

  const pauseState = config.pausable
    ? `
    bool private _paused;

    event Paused(address account);
    event Unpaused(address account);

    modifier whenNotPaused() {
        require(!_paused, "Pausable: paused");
        _;
    }

    function paused() public view returns (bool) {
        return _paused;
    }

    function pause() public onlyOwner {
        _paused = true;
        emit Paused(msg.sender);
    }

    function unpause() public onlyOwner {
        _paused = false;
        emit Unpaused(msg.sender);
    }`
    : "";

  const mintFunction = config.mintable
    ? `
    function mint(address to, uint256 amount) public onlyOwner returns (bool) {
        _mint(to, amount);
        return true;
    }`
    : "";

  const burnFunction = config.burnable
    ? `
    function burn(uint256 amount) public returns (bool) {
        _burn(msg.sender, amount);
        return true;
    }`
    : "";

  const transferGuard = config.pausable ? " whenNotPaused" : "";
  const constructorOwner = needsOwner
    ? `
        _owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);`
    : "";

  return {
    contractName,
    source: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ${contractName} {
    string private constant _NAME = "${sanitizeStringLiteral(config.name.trim())}";
    string private constant _SYMBOL = "${sanitizeStringLiteral(symbol)}";
    uint8 private constant _DECIMALS = ${config.decimals};
    uint256 private constant _INITIAL_SUPPLY = ${initialSupplyWei.toString()};

    uint256 private _totalSupply;
    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
${ownerState}
${pauseState}
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor() {
${constructorOwner}
        _mint(msg.sender, _INITIAL_SUPPLY);
    }

    function name() public pure returns (string memory) {
        return _NAME;
    }

    function symbol() public pure returns (string memory) {
        return _SYMBOL;
    }

    function decimals() public pure returns (uint8) {
        return _DECIMALS;
    }

    function totalSupply() public view returns (uint256) {
        return _totalSupply;
    }

    function balanceOf(address account) public view returns (uint256) {
        return _balances[account];
    }

    function allowance(address owner_, address spender) public view returns (uint256) {
        return _allowances[owner_][spender];
    }

    function transfer(address to, uint256 amount) public${transferGuard} returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) public${transferGuard} returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public${transferGuard} returns (bool) {
        uint256 currentAllowance = _allowances[from][msg.sender];
        require(currentAllowance >= amount, "ERC20: insufficient allowance");
        unchecked {
            _approve(from, msg.sender, currentAllowance - amount);
        }
        _transfer(from, to, amount);
        return true;
    }
${mintFunction}
${burnFunction}
    function _transfer(address from, address to, uint256 amount) internal {
        require(from != address(0), "ERC20: transfer from zero address");
        require(to != address(0), "ERC20: transfer to zero address");
        uint256 fromBalance = _balances[from];
        require(fromBalance >= amount, "ERC20: transfer amount exceeds balance");
        unchecked {
            _balances[from] = fromBalance - amount;
        }
        _balances[to] += amount;
        emit Transfer(from, to, amount);
    }

    function _mint(address account, uint256 amount) internal {
        require(account != address(0), "ERC20: mint to zero address");
        _totalSupply += amount;
        _balances[account] += amount;
        emit Transfer(address(0), account, amount);
    }

    function _burn(address account, uint256 amount) internal {
        require(account != address(0), "ERC20: burn from zero address");
        uint256 accountBalance = _balances[account];
        require(accountBalance >= amount, "ERC20: burn amount exceeds balance");
        unchecked {
            _balances[account] = accountBalance - amount;
        }
        _totalSupply -= amount;
        emit Transfer(account, address(0), amount);
    }

    function _approve(address owner_, address spender, uint256 amount) internal {
        require(owner_ != address(0), "ERC20: approve from zero address");
        require(spender != address(0), "ERC20: approve to zero address");
        _allowances[owner_][spender] = amount;
        emit Approval(owner_, spender, amount);
    }
}`
  };
}
