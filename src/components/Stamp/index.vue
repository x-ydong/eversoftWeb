<template>
  <div class="stamp-container">
    <div class="documents-title">
      <span class="documents-title-deleted">{{tagText}}</span>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    tagText: {
      type: String,
      default: "已作废",
    },
  },
  components: {},
  data() {
    return {}
  },
  created() {},
  destroyed() {},
  mounted() {},
  methods: {},
}
</script>
<style lang="scss" scoped>
.stamp-container {
  position: absolute;
  transform: rotate(-7deg);
  -ms-transform: rotate(-7deg); /* IE 9 */
  -moz-transform: rotate(-7deg); /* Firefox */
  -webkit-transform: rotate(-7deg); /* Safari 和 Chrome */
  -o-transform: rotate(-7deg); /* Opera */
  z-index: 999;
  left: 35%;
  top: 40%;
}
.documents-title {
  text-align: center;
  font-size: 40px;
  padding-bottom: 20px;
  font-weight: bold;
}
.documents-title-deleted {
  text-align: center;
  font-size: 100px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}
</style>
