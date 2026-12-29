"""RealVisXL V5.0 Lightning(OpenRAIL++)로 장면 후보를 CPU에서 만듦. 한 장마다 nature-xl3 가지에 올림."""
import sys,gc,time,subprocess,torch,os
from diffusers import StableDiffusionXLPipeline,EulerDiscreteScheduler,UNet2DConditionModel,AutoencoderKL
torch.set_num_threads(4);R='SG161222/RealVisXL_V5.0_Lightning'
s,o=sys.argv[1:3];seeds=[int(x) for x in sys.argv[3].split(',')]
P={
'moss':"extreme macro photo at ground level inside a miniature forest of vivid green moss, tall thin moss stalks with capsules rising like giant trees, each holding a perfect round glowing water droplet, soft emerald carpet stretching into dark blurred distance, one tiny red mite, golden backlight, deep shadows, mist, magical immense scale, razor sharp focus, award winning macro nature photography, highly saturated",
'rain':"photo from below looking up under one enormous green taro leaf in a heavy summer downpour, backlit translucent leaf with glowing branching veins, fat water drops hanging from the leaf edge, silver streaks of rain falling, dark wet jungle behind, splashing droplets, dramatic light, razor sharp, highly saturated emerald, award winning nature photography",
'dawn':"very low viewpoint photo of an endless wild meadow of tall silver grass and wildflowers at sunrise, dew drops sparkling on every blade, golden mist flowing, enormous glowing sky with vast layered clouds pink and gold, sun just above the horizon, distant dark mountains, immense scale, breathtaking, razor sharp, highly saturated landscape photography",
'grass':"extreme low angle photo from the ground, towering giant wild grass and huge leaves rising overhead like skyscrapers, tiny child's view, sun bursting through, translucent glowing emerald blades with veins, sparkling dew drops, deep dark shadows, mist and light rays, vivid saturated, award winning macro nature photography, razor sharp",
'wing':"macro photo filling the whole frame with the brilliant electric blue wing of a morpho butterfly, glowing metallic sapphire and violet iridescence everywhere, fine rows of tiny shimmering scales, a few thin black veins branching like rivers, tiny dew drops, strong raking light, deep shadows, razor sharp, vivid neon saturated blue",
'frog':"extreme macro portrait photo of a vivid green tree frog facing the camera, huge glossy golden eyes with detailed iris, wet bumpy glistening skin, water droplets, sitting on a dark wet leaf, black background, dramatic rim light, national geographic, razor sharp, highly saturated",
'pond':"underwater photo from the bottom of a wild pond looking up at the bright rippling surface, tall emerald water plants rising like a forest, translucent glowing frog eggs clusters, golden sun rays through green water, floating particles, lily pads silhouettes above, immense, magical, razor sharp, highly saturated",
'fireflies':"long exposure night photo of a still black pond in a forest clearing, thousands of glowing green gold fireflies among tall reeds and ferns mirrored in the water, colossal bright milky way overhead between black trees, teal and magenta sky, low viewpoint, breathtaking, razor sharp",
}
W,H=(768,1344) if o=='p' else (1344,768)
t=time.time();pipe=StableDiffusionXLPipeline.from_pretrained(R,unet=None,vae=None,torch_dtype=torch.float32,variant='fp16',use_safetensors=True)
with torch.no_grad():pe,_,pp,_=pipe.encode_prompt(P[s],device='cpu',num_images_per_prompt=1,do_classifier_free_guidance=False)
sc=EulerDiscreteScheduler.from_config(pipe.scheduler.config,timestep_spacing='trailing');del pipe;gc.collect()
unet=UNet2DConditionModel.from_pretrained(R,subfolder='unet',variant='fp16',torch_dtype=torch.float32,use_safetensors=True).to(memory_format=torch.channels_last)
vae=AutoencoderKL.from_pretrained('madebyollin/sdxl-vae-fp16-fix',torch_dtype=torch.float32);vae.enable_tiling()
pipe=StableDiffusionXLPipeline(vae=vae,text_encoder=None,text_encoder_2=None,tokenizer=None,tokenizer_2=None,unet=unet,scheduler=sc,add_watermarker=False)
print('load',time.time()-t,flush=True);os.makedirs('tools/nature/raw',exist_ok=True);sh=lambda c:subprocess.run(c,shell=True)
for sd in seeds:
  t=time.time();im=pipe(prompt_embeds=pe,pooled_prompt_embeds=pp,width=W,height=H,num_inference_steps=7,guidance_scale=1.0,generator=torch.Generator().manual_seed(sd)).images[0]
  f=f'tools/nature/raw/{s}-{o}-x{sd}.png';im.save(f);print(f,time.time()-t,flush=True)
  sh(f"git add {f}; git commit -qm '후보 {s}-{o}-{sd}'; for i in 1 2 3 4 5 6 7 8; do git pull -q --rebase origin nature-xl3 && git push -q origin HEAD:nature-xl3 && break; sleep $((RANDOM%9+2)); done")
