UPDATE users SET username = 'user_' || substr(md5(id::text), 1, 10) WHERE username ~ '^\.|\.$|\.\.';

ALTER TABLE users ADD CONSTRAINT ck_users_username_dots CHECK (username !~ '^\.|\.$|\.\.');
