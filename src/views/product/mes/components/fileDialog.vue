<template>
  <el-dialog
    append-to-body
    :visible.sync="show"
    width="420px"
    top="15vh"
  >
    <div class="poHeader">{{ title }}</div>
    <div class="content">
      <div v-for="(item,index) in List" :key="index" class="item">
        <div class="left">
          <div class="title">编号</div>
          <div>{{ item.code }}</div>
          <div class="title">存放位置</div>
          <div class="borderNone">{{ item.storageArea }}</div>
        </div>
        <div class="rightImg">
          <img :src="item.imgPath" alt="">
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'FileDialog',
  data() {
    return {
      show: false,
      List: [],
      title: '刀模信息'
    }
  },
  methods: {
    showDialog(title, data) {
      this.show = true
      this.title = title
      this.List = [...data]
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__body{
  padding: 20px 10px;
}
.content{
  padding: 0 10px;
  box-sizing: border-box;
  max-height: 540px;
  overflow: auto;
}
.poHeader{
  position: absolute;
  top: 20px;
  font-weight: 600;
  font-size: 18px;
}
.item{
  height: 165px;
  display: flex;
  align-items: center;
  border: 1px solid #ccc;
  border-radius: 2px;
  margin-bottom: 15px;
  .left{
    width:50%;
    height: 100%;
    .title{
      font-weight: 600;
    }
    div{
      box-sizing: border-box;
      height: 25%;
      padding-left: 10px;
      display: flex;
      align-items: center;
      border-right: 1px solid #ccc;
      border-bottom: 1px solid #ccc;
    }
    .borderNone{
      border-bottom: 0;
    }
  }
  .rightImg{
    width:50%;
    height: 100%;
    padding:10px;
    box-sizing: border-box;
    display: flex;
    align-items: cemter;
    justify-content: center;
    img{
      flex: 0 0 100%;
      min-width: 100%;
      height: auto;
      max-height: 100%;
    }
  }
}
</style>
