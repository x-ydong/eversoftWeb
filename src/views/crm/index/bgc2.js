export default {
    bind (el, binding) {
        let  _ops2 = binding.value,
            _c2 = el.getElementsByClassName(_ops2.className);
        _c2[_ops2.curIndex2].className  +=  ` ${_ops2.activeClass}`
    },
    update (el, binding) {
        let _ops2 = binding.value,
            _oDps2 = binding.oldValue,
            _c2 = el.getElementsByClassName(_ops2.className);
            _c2[_oDps2.curIndex2].className = `${_oDps2.className}`
            _c2[_ops2.curIndex2].className += ` ${_ops2.activeClass}`
    },
}