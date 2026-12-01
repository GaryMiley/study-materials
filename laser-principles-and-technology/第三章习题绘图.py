from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

OUT = Path(__file__).resolve().parent
plt.rcParams['font.sans-serif'] = ['Microsoft YaHei', 'SimHei', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False
plt.rcParams['axes.spines.top'] = False
plt.rcParams['axes.spines.right'] = False

# 8: illustrative dimensionless parameters, W_p*tau_2=2 and t_0/tau_2=2.
t = np.linspace(0, 5, 1200)
t0, p = 2., 2.
pump = np.where(t <= t0, p, 0.)
nend = p/(1+p)*(1-np.exp(-(1+p)*t0))
n2 = np.where(t <= t0, p/(1+p)*(1-np.exp(-(1+p)*t)),
              nend*np.exp(-(t-t0)))
fig, axs = plt.subplots(2, 1, figsize=(7.5, 5.4), sharex=True, layout='constrained')
axs[0].plot(t, pump, color='#d57624', lw=2)
axs[0].set(ylabel=r'$W_{13}\tau_2$', title='第8题：矩形泵浦与上能级粒子数（示例）', ylim=(-.1, 2.3))
axs[1].plot(t, n2, color='#176b9c', lw=2.5)
axs[1].set(xlabel=r'$t/\tau_2$', ylabel=r'$n_2/n$', ylim=(0, .8))
for ax in axs:
    ax.axvline(t0, color='#888', lw=1, ls=':')
    ax.grid(alpha=.18)
fig.savefig(OUT/'第三章_题8_粒子数波形.png', dpi=180)
plt.close(fig)

# 9: closed, equal-degeneracy two-level absorber, hole cannot deplete beyond half.
x = np.linspace(-3.5, 3.5, 2000)
base = np.exp(-np.log(2)*x*x)
fig, axs = plt.subplots(1, 3, figsize=(12, 3.4), layout='constrained', sharey=True)
for ax, center, title in zip(axs, [None, 1., 0.],
                            ['(1) 远离多普勒吸收带', '(2) 蓝失谐：半个多普勒线宽', '(3) 中心频率共振']):
    if center is None:
        ground = base
    else:
        s = 10/(1+((x-center)/.04)**2)
        ground = base*(1+.5*s)/(1+s)
        ax.axvline(center, ls=':', lw=1, color='#888')
    ax.plot(x, base, '--', lw=1.5, color='#aaa', label='无光时')
    ax.plot(x, ground, lw=2, color='#176b9c', label='有光时')
    ax.set(title=title, xlabel=r'$v_z/v_h$', ylim=(0, 1.08))
    ax.grid(alpha=.18)
axs[0].set_ylabel('归一化基态粒子数密度')
axs[0].legend(frameon=False, fontsize=9)
fig.savefig(OUT/'第三章_题9_速度烧孔.png', dpi=180)
plt.close(fig)

# 21: gain medium; co-propagating beams burn different velocity groups,
# counter-propagating symmetric frequencies address the same group.
fig, axs = plt.subplots(1, 2, figsize=(10, 3.8), layout='constrained', sharey=True)
for ax, centers, title in zip(axs, [(1., -1.), (1., 1.)],
                             ['(a) 同向传播：两个烧孔', '(b) 反向传播：两个烧孔重合']):
    den = 1+5/(1+((x-centers[0])/.12)**2)+2/(1+((x-centers[1])/.12)**2)
    inversion = base/den
    ax.plot(x, base, '--', lw=1.5, color='#aaa', label='小信号反转分布')
    ax.plot(x, inversion, lw=2.2, color='#176b9c', label='强光作用后')
    for center in sorted(set(centers)):
        ax.axvline(center, color='#888', lw=1, ls=':')
    ax.set(title=title, xlabel=r'$v_z/v_\delta$', ylim=(0, 1.08))
    ax.grid(alpha=.18)
axs[0].set_ylabel('归一化反转粒子数密度')
axs[1].legend(frameon=False, fontsize=9)
fig.savefig(OUT/'第三章_题21_双光束烧孔.png', dpi=180)
plt.close(fig)
print('Created plots for exercises 8, 9, 21.')
