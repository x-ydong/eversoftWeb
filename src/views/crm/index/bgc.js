export default {
    bind (el, binding) {
        console.log(binding);
        let  _ops = binding.value,
            _c = el.getElementsByClassName(_ops.className);
        _c[_ops.curIndex].className  +=  ` ${_ops.activeClass}`
    },
    update (el, binding) {
        let _ops = binding.value,
            _oDps = binding.oldValue,
            _c = el.getElementsByClassName(_ops.className);
            _c[_oDps.curIndex].className = `${_oDps.className}`
            _c[_ops.curIndex].className += ` ${_ops.activeClass}`
    },
}