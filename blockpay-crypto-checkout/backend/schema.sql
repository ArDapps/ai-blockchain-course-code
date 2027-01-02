CREATE TABLE IF NOT EXISTS activity (
  chain integer NOT NULL,
  contract text NOT NULL,
  hash text NOT NULL,
  id text NOT NULL,
  actor text NOT NULL,
  wei numeric(78,0) NOT NULL,
  step smallint NOT NULL,
  block_no bigint NOT NULL,
  PRIMARY KEY (chain, contract, hash),
  UNIQUE (chain, contract, id, step)
);
