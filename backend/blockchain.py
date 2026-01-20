import json
import os
from web3 import Web3

class BlockchainService:
    def __init__(self):
        self.rpc_url = "http://127.0.0.1:8545"
        self.w3 = Web3(Web3.HTTPProvider(self.rpc_url))
        
        # Load Contract Address
        try:
            with open("contract_address.txt", "r") as f:
                self.contract_address = f.read().strip()
        except FileNotFoundError:
            print("Warning: contract_address.txt not found. Blockchain logging disabled.")
            self.contract_address = None

        # Load ABI
        abi_path = "artifacts/contracts/HealthcareAccessLog.sol/HealthcareAccessLog.json"
        if os.path.exists(abi_path):
            with open(abi_path, "r") as f:
                artifact = json.load(f)
                self.abi = artifact["abi"]
        else:
             print("Warning: ABI not found.")
             self.abi = []

        if self.contract_address and self.abi:
            self.contract = self.w3.eth.contract(address=self.contract_address, abi=self.abi)
            # Use the first account as the 'system' sender for logs
            self.default_account = self.w3.eth.accounts[0] 
        else:
            self.contract = None

    def log_access(self, record_id: str, user_id: str, access_type: int, reason: str):
        """
        Logs an access event to the blockchain.
        access_type: 0=READ, 1=SEARCH, 2=FAILED, 3=CREATED
        """
        if not self.contract:
            print("Blockchain contract not initialized. skipping log.")
            return

        # Hash IDs for privacy on-chain (as per requirement)
        record_hash = self.w3.keccak(text=record_id)
        user_hash = self.w3.keccak(text=user_id)
        
        try:
            tx_hash = self.contract.functions.logAccess(
                record_hash,
                user_hash,
                access_type,
                reason
            ).transact({'from': self.default_account})
            
            # Wait for receipt? Async? For performance, maybe just fire and forget or await in background.
            # In FastAPI, we might want to make this async but Web3.py is sync by default unless AsyncWeb3 is used.
            # Keeping it sync for simplicity in prototype, or could use run_in_executor.
            print(f"Blockchain Log Tx: {self.w3.to_hex(tx_hash)}")
        except Exception as e:
            print(f"Blockchain Error: {e}")

# Access Enum mapping
ACCESS_READ = 0
ACCESS_SEARCH = 1
ACCESS_FAILED = 2
ACCESS_CREATED = 3
