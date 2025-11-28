use anchor_lang::prelude::*;

declare_id!("AuQ72X8torPMJdStGdjYGTAJByKgKDpZK3ietJXX2RVJ");

#[program]
pub mod anchor_voting_app {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, name: String) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        ctx.accounts.candidate.candidate_name = name;
        ctx.accounts.candidate.vote_count = 0;
        Ok(())
    }

    pub fn vote(ctx: Context<Vote>, _candidate_name: String) -> Result<()> {
        // Your code here
        ctx.accounts.candidate.vote_count += 1;
        ctx.accounts.voter.candidate_name = _candidate_name;
        ctx.accounts.voter.timestamp = Clock::get()?.unix_timestamp;

        msg!("Vote cast successfully!");
        Ok(())
    }
}

#[account]
pub struct Candidate {
    pub vote_count: u64,
    pub candidate_name: String,
}

#[derive(Accounts)]
#[instruction(name:String)]
pub struct Initialize<'info> {
    #[account(init,
         payer=signer,
         space=8 + 8 + 64,
         seeds=[name.as_bytes(), signer.key().as_ref(), b"candidate"],
         bump
        )]
    pub candidate: Account<'info, Candidate>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(candidate_name:String)]
pub struct Vote<'info> {
    #[account(mut,seeds=[candidate_name.as_bytes(), b"candidate"], bump)]
    pub candidate: Account<'info, Candidate>,
    #[account(init,
         payer=signer,
         space=8 + 64 + 8,
         seeds=[candidate_name.as_bytes(), signer.key().as_ref(), b"voter"],
         bump
        )]
    pub voter: Account<'info, Voter>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}
#[account]
pub struct Voter {
    pub candidate_name: String,
    pub timestamp: i64,
}
