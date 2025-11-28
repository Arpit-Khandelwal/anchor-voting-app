import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { AnchorVotingApp } from "../target/types/anchor_voting_app";

describe("anchor-voting-app", () =>
{
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());
  const program = anchor.workspace.anchorVotingApp as Program<AnchorVotingApp>;

  // generate a new keypair
  const [candidate_arpit] = anchor.web3.PublicKey.findProgramAddressSync([Buffer.from("arpit"), Buffer.from("candidate")], program.programId);

  const [candidate_gemini] = anchor.web3.PublicKey.findProgramAddressSync([Buffer.from("gemini"), Buffer.from("candidate")], program.programId);

  console.log("candidate arpit pubkey: ", candidate_arpit);
  console.log("candidate gemini pubkey: ", candidate_gemini);
  const transferSol = async (from: anchor.web3.Keypair, to: anchor.web3.PublicKey, amountSol: number) =>
  {
    const transaction = new anchor.web3.Transaction().add(
      anchor.web3.SystemProgram.transfer({
        fromPubkey: from.publicKey,
        toPubkey: to,
        lamports: amountSol * anchor.web3.LAMPORTS_PER_SOL,
      })
    );

    const signature = await anchor.web3.sendAndConfirmTransaction(
      anchor.getProvider().connection,
      transaction,
      [from]
    );

    console.log(`Transferred ${amountSol} SOL from ${from.publicKey.toBase58()} to ${to.toBase58()}. Transaction signature: ${signature}`);
  }



  const mainWallet = anchor.web3.Keypair.fromSecretKey(Uint8Array.from([50, 9, 93, 246, 71, 52, 29, 148, 33, 205, 59, 36, 244, 66, 73, 128, 251, 139, 11, 196, 128, 103, 168, 70, 148, 91, 241, 133, 52, 178, 201, 141, 161, 92, 186, 42, 250, 192, 122, 89, 81, 229, 108, 152, 160, 66, 83, 72, 198, 254, 153, 86, 152, 204, 184, 145, 162, 48, 203, 206, 141, 137, 247, 150]))

  console.log("Main wallet pubkey: ", mainWallet.publicKey.toBase58());


  // it("Is initialized!", async () =>
  // {
  //   // Add your test here.
  //   const tx1 = await program.methods.initialize("arpit").rpc();
  //   const tx2 = await program.methods.initialize("gemini").rpc();

  //   console.log("Your transaction signature for arpit: ", tx1);
  //   console.log("Your transaction signature for gemini: ", tx2);


  //   let data1 = await program.account.candidate.fetch(candidate_arpit);
  //   let data2 = await program.account.candidate.fetch(candidate_gemini);

  //   console.log("arpit data: ", data1);
  //   console.log("gemini data: ", data2);

  // });

  // it("Voting for arpit!", async () =>
  // {
  //   await program.methods.vote("arpit").rpc();

  //   let data = await program.account.candidate.fetch(candidate_arpit);
  //   console.log(data.candidateName, " vote: ", data.voteCount);
  // });
  // it("Voting twice for gemini!", async () =>
  // {
  //   await program.methods.vote("gemini").rpc();
  //   await program.methods.vote("gemini").rpc();
  //   let data = await program.account.candidate.fetch(candidate_gemini);
  //   console.log(data.candidateName, " vote: ", data.voteCount);
  // });
  it("Voting from different wallet for both", async () =>
  {



    // generate new wallet

    let i = 0;
    while (i++ < 5) {


      const wallet = anchor.web3.Keypair.generate();

      const provider = new anchor.AnchorProvider(anchor.getProvider().connection, new anchor.Wallet(wallet), {});
      const programNewWallet = new anchor.Program<AnchorVotingApp>(program.idl as anchor.Idl, provider);
      // airdrop some sol to new Wallet

      await transferSol(mainWallet, wallet.publicKey, 0.01);

      await programNewWallet.methods.vote("arpit").rpc();
      // await programNewWallet.methods.vote("gemini").rpc();

      let data1 = await program.account.candidate.fetch(candidate_arpit);
      let data2 = await program.account.candidate.fetch(candidate_gemini);

      console.log("After voting from different wallet:");
      console.log(data1.candidateName, " vote: ", data1.voteCount);
      console.log(data2.candidateName, " vote: ", data2.voteCount);
    }

  })
});

