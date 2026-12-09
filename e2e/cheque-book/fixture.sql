-- Test rows for e2e/cheque-book (member 7, account type 112, branch 101) on a THROW-AWAY DB copy only.
insert into cscufms.chqbook(branchno,memtype,memno,acctype,accno,chqefx,chqbpage,chqslno,chqpstat,chqpstatdesc,chqpdt,chqbstat,chqbstatdesc,chqbstatdt,chqbissdt,bookcount,revflag)
select 101,1,7,112,101112100007001,'CHQA',3,n,case when n=101 then 2 else 1 end,case when n=101 then 'Cashed' else 'Uncashed' end,case when n=101 then timestamp '2025-03-04' end,1,'Valid',null,timestamp '2025-03-01',1,0 from generate_series(101,103) n;
insert into cscufms.chqbook(branchno,memtype,memno,acctype,accno,chqefx,chqbpage,chqslno,chqpstat,chqpstatdesc,chqpdt,chqbstat,chqbstatdesc,chqbstatdt,chqbissdt,bookcount,revflag)
select 101,1,7,112,101112100007001,'CHQB',2,n,3,'Stopped',timestamp '2025-05-02',3,'Stopped',timestamp '2025-05-02',timestamp '2025-04-20',2,0 from generate_series(201,202) n;
insert into cscufms.chqcounter(branchno,chqefx,chqbpage,chqslno,chqpstat,chqpstatdesc,chqbstat,chqbstatdesc,chqbissdt)
select 101,'CTR',2,n,1,'Uncashed',1,'Valid',timestamp '2025-02-10' from generate_series(1,2) n;
