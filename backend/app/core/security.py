from pwdlib import PasswordHash

# Uses the recommended secure settings
password_hash = PasswordHash.recommended()  

# plaintext -> hash
def hash_password(password: str) -> str:
    return password_hash.hash(password)  

# compare user input password with the hash 
def verify_password(password: str, hashed_password: str) -> bool:
    return password_hash.verify(password, hashed_password) 