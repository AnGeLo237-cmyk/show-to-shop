# Runbook — Récupération de compte admin

## Scénario 1 : Admin A perd l'accès à son compte

**Procédure** (exécutée par Admin B) :

1. Se connecter sur Supabase Dashboard → Authentication → Users
2. Chercher l'email de l'Admin A
3. Cliquer sur les 3 points → "Send password recovery"
4. L'Admin A reçoit un email pour réinitialiser son mot de passe
5. Après reset, l'Admin A doit re-enrôler sa 2FA (page /admin/securite)

## Scénario 2 : Admin A perd son téléphone (2FA)

**Procédure** (exécutée par Admin B) :

1. Se connecter sur Supabase Dashboard → Authentication → Users → Admin A
2. Onglet "Factors" → supprimer le facteur TOTP de l'Admin A
3. L'Admin A peut maintenant se connecter (aal1 uniquement)
4. Il doit re-enrôler sa 2FA depuis /admin/securite

## Scénario 3 : Les deux admins perdent l'accès

**Procédure** (via accès Supabase Dashboard avec le mot de passe DB) :

1. Se connecter au SQL Editor de Supabase
2. Créer un nouvel utilisateur admin temporaire via le Dashboard
3. L'ajouter à platform_admins :
   INSERT INTO platform_admins (user_id) VALUES ('<nouvel-uuid>');
4. Réinitialiser les accès des autres admins
5. Révoquer le compte temporaire :
   UPDATE platform_admins SET revoked_at = now() WHERE user_id = '<nouveau-uuid>';

## Scénario 4 : Un admin enrôle un facteur TOTP mais perd son téléphone avant de configurer un 2ème admin, il est bloqué

**Procédure** (via Supabase) : 

1. Trouver les facteurs 2FA de l'utilisateur
select id, user_id, friendly_name, factor_type, status, created_at
from auth.mfa_factors
where user_id = '<uuid-de-l-admin>';

2. Supprimer le facteur (via service_role, SQL Editor)
delete from auth.mfa_factors where user_id = '<uuid-de-l-admin>' and status = 'verified';

3. L'admin peut maintenant se reconnecter en aal1 et ré-enrôler

## Règles importantes

- **Ne jamais** attribuer le rôle admin à un compte partagé
- **Ne jamais** désactiver la 2FA sur un compte admin (sauf runbook scénario 2)
- **Toujours** vérifier l'audit log après un incident
- **Toujours** avoir au moins 2 admins actifs